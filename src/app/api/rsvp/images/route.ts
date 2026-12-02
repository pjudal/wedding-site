import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { readAlbumObject, writeAlbumObject } from "@/lib/photos";

export async function POST(request: Request) {
  try {
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength > 2_000_000) return Response.json({ error: "Choose an image under 2 MB." }, { status: 413 });

    const image = sharp(Buffer.from(bytes), { limitInputPixels: 16_000_000 });
    const { format } = await image.metadata();
    if (format !== "png" && format !== "jpeg" && format !== "webp") {
      return Response.json({ error: "Choose a PNG, JPEG, or WebP image." }, { status: 400 });
    }
    const png = await image.rotate().png().toBuffer();
    const id = randomUUID();
    await writeAlbumObject(`rsvp-image-${id}.png`, new Uint8Array(png).buffer, "image/png");
    return Response.json({ src: `/api/rsvp/images?id=${id}` });
  } catch {
    return Response.json({ error: "Couldn’t upload this image. Try a smaller PNG or JPEG." }, { status: 422 });
  }
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
  try {
    const image = await readAlbumObject(`rsvp-image-${id}.png`);
    if (!image) return new Response(null, { status: 404 });
    return new Response(image.body, { headers: {
      "Content-Type": "image/png",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    } });
  } catch {
    return new Response(null, { status: 503 });
  }
}
