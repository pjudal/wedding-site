import { photoJpeg } from "./photo-jpeg";

export const albumPhotoAccept = "image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,.heic,.heif,.cr3";

export function acceptsAlbumPhoto(file: File) {
  return /^image\/(jpeg|png|webp|gif|avif|heic|heif)$/i.test(file.type) || /\.(heic|heif|cr3)$/i.test(file.name);
}

// CR3 containers can include both a thumbnail and a full-size JPEG preview.
async function cr3Preview(file: File): Promise<Blob> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let best: Blob | undefined;
  let bestArea = 0;
  for (let start = 0; start < bytes.length - 4; start++) {
    if (bytes[start] !== 255 || bytes[start + 1] !== 216 || bytes[start + 2] !== 255) continue;
    let cursor = start + 2;
    // Skip JPEG header segments by length, including any EXIF thumbnail.
    while (bytes[cursor] === 255 && cursor + 3 < bytes.length) {
      const marker = bytes[cursor + 1];
      const length = bytes[cursor + 2] * 256 + bytes[cursor + 3];
      if (length < 2) break;
      cursor += length + 2;
      if (marker !== 218) continue;
      while (cursor + 1 < bytes.length && (bytes[cursor] !== 255 || bytes[cursor + 1] !== 217)) cursor++;
      if (cursor + 1 >= bytes.length) break;
      const candidate = file.slice(start, cursor + 2, "image/jpeg");
      const bitmap = await createImageBitmap(candidate).catch(() => null);
      if (bitmap) {
        const area = bitmap.width * bitmap.height;
        if (area > bestArea) {
          best = candidate;
          bestArea = area;
        }
        bitmap.close();
        start = cursor + 1;
      }
      break;
    }
  }
  if (!best) throw new Error("This CR3 doesn’t have a readable JPEG preview. Export it as a JPEG and try again.");
  return best;
}

export async function prepareAlbumPhoto(file: File): Promise<Blob> {
  const raw = /\.cr3$/i.test(file.name);
  if (!raw && !/\.(heic|heif)$/i.test(file.name) && !/^image\/(heic|heif)$/i.test(file.type)) return file;

  let source: Blob = raw ? await cr3Preview(file) : file;
  if (!raw) {
    try {
      const { heicTo } = await import("heic-to/next");
      source = await heicTo({ blob: file, type: "image/jpeg" });
    } catch {
      // Some browsers can decode HEIF variants directly.
    }
  }
  const url = URL.createObjectURL(source);
  try {
    return await photoJpeg(url);
  } catch {
    throw new Error(`Couldn’t convert ${file.name}. Export it as a JPEG and try again.`);
  } finally {
    URL.revokeObjectURL(url);
  }
}
