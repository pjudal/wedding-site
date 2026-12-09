import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { defaultFirstsIntro, firstsDraft, firstsPhotoId, firstsPublished, validFirstDate, type First } from "@/lib/firsts";
import { isAlbumDraftKey, readAlbumObject, readOnlineAlbumDraft, saveOnlineAlbumDraft, writeAlbumObject } from "@/lib/photos";

const privateHeaders = { "Cache-Control": "private, no-store" };

function authorized(request: Request) {
  return isAlbumDraftKey(request.headers.get("x-firsts-admin"));
}

function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: privateHeaders });
}

function validEntries(value: unknown): value is First[] {
  if (!Array.isArray(value) || value.length > 150) return false;
  return new Set(value.map((entry) => entry?.id)).size === value.length && value.every((entry) =>
    entry && typeof entry.id === "string" && firstsPhotoId.test(entry.id) &&
    typeof entry.title === "string" && entry.title.length <= 120 &&
    typeof entry.story === "string" && entry.story.length <= 1600 &&
    typeof entry.date === "string" && (entry.date === "" || validFirstDate(entry.date)) &&
    (entry.frame === "portrait" || entry.frame === "landscape") &&
    (entry.photo === null || typeof entry.photo === "string" && firstsPhotoId.test(entry.photo)) &&
    Number.isFinite(entry.zoom) && entry.zoom >= 1 && entry.zoom <= 3 &&
    Number.isFinite(entry.x) && Math.abs(entry.x) <= 100);
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const draft = !params.has("photo");
  if (draft && !authorized(request)) return error("Enter the online draft access key.", 403);
  try {
    const id = params.get(draft ? "draftPhoto" : "photo");
    if (id === null) {
      return Response.json(await readOnlineAlbumDraft(firstsDraft), { headers: privateHeaders });
    }
    if (!firstsPhotoId.test(id)) return new Response(null, { status: 404 });
    const object = await readAlbumObject(`firsts-${draft ? "draft-" : ""}${id}.jpg`);
    if (!object) return new Response(null, { status: 404 });
    return new Response(object.body, { headers: {
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": draft ? privateHeaders["Cache-Control"] : "public, max-age=31536000, immutable",
    } });
  } catch {
    return error("Timeline storage is temporarily unavailable.", 503);
  }
}

export async function POST(request: Request) {
  if (!request.headers.has("x-firsts-admin") || !authorized(request)) return error("Open Firsts Admin to make changes.", 403);
  const action = new URL(request.url).searchParams.get("action");
  try {
    if (action === "upload") {
      const bytes = await request.arrayBuffer();
      if (!bytes.byteLength || bytes.byteLength > 4_000_000) return error("Choose a photo under 4 MB.", 400);
      let jpeg: Buffer;
      try {
        jpeg = await sharp(Buffer.from(bytes), { limitInputPixels: 60_000_000 })
          .rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
          .flatten({ background: "#ffffff" }).jpeg({ quality: 84 }).toBuffer();
      } catch {
        return error("Choose a readable JPEG, PNG, or WebP photo.", 400);
      }
      const id = randomUUID();
      await writeAlbumObject(`firsts-draft-${id}.jpg`, new Uint8Array(jpeg).buffer, "image/jpeg");
      return Response.json({ id });
    }
    if (action !== "save" && action !== "publish") return error("Unknown timeline action.", 400);
    const raw = await request.text();
    if (raw.length > 400_000) return error("The timeline is too large.", 400);
    let payload;
    try { payload = JSON.parse(raw); } catch { return error("Invalid timeline.", 400); }
    const { entries, intro = defaultFirstsIntro, revision } = payload ?? {};
    if (typeof intro !== "string" || intro.length > 1600 || !validEntries(entries) || (revision !== null && (typeof revision !== "string" || !/^"[a-f0-9]{32,64}"$/i.test(revision)))) {
      return error("Invalid timeline draft.", 400);
    }
    if (action === "publish") {
      if (entries.some((entry) => !entry.title.trim() || !entry.date || !entry.story.trim() || !entry.photo)) {
        return error("Give every memory a photo, title, date, and story before publishing.", 400);
      }
    }
    const published = action === "publish" ? await readOnlineAlbumDraft(firstsPublished) : null;
    const body = new TextEncoder().encode(JSON.stringify({ entries, intro })).buffer;
    const nextRevision = await saveOnlineAlbumDraft(body, revision, firstsDraft);
    if (!nextRevision) return error("Another device saved a newer draft. Reload before saving again.", 409);
    if (published) {
      try {
        for (const id of new Set(entries.map((entry) => entry.photo))) {
          if (await readAlbumObject(`firsts-${id}.jpg`)) continue;
          const photo = await readAlbumObject(`firsts-draft-${id}.jpg`);
          if (!photo) throw new Error("Missing timeline photo");
          await writeAlbumObject(`firsts-${id}.jpg`, await photo.arrayBuffer(), "image/jpeg");
        }
        if (!await saveOnlineAlbumDraft(body, published.revision, firstsPublished)) {
          return Response.json({ revision: nextRevision, error: "Draft saved. Another device published first. Review the timeline before publishing again." }, { status: 409 });
        }
        revalidatePath("/our-story");
      } catch {
        return Response.json({ revision: nextRevision, error: "Draft saved. Publishing failed. Please try again." }, { status: 503 });
      }
    }
    return Response.json({ revision: nextRevision });
  } catch {
    return error("Couldn’t save to timeline storage. Your edits are still open.", 503);
  }
}
