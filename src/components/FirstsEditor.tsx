"use client";

import { useEffect, useRef, useState } from "react";
import { FirstsIntro, FirstsTimeline, InstaxPhoto } from "./FirstsTimeline";
import { firstsPhotoUrl, readFirstsContent, defaultFirstsIntro, type First } from "@/lib/firsts";
import { albumPhotoAccept, prepareAlbumPhoto } from "@/lib/album-photo-import";
import { photoJpeg } from "@/lib/photo-jpeg";

const field = "block w-full rounded-lg border border-dusk-200 bg-white px-3 py-2 text-dusk-950";
const button = "rounded-full bg-dusk-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";

export function FirstsEditor({ needsKey }: { needsKey: boolean }) {
  const [key, setKey] = useState("");
  const [access, setAccess] = useState<string | null>(needsKey ? null : "");
  const [intro, setIntro] = useState(defaultFirstsIntro);
  const [entries, setEntries] = useState<First[] | null>(null);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [revision, setRevision] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const urls = useRef<string[]>([]);

  useEffect(() => () => urls.current.splice(0).forEach((url) => URL.revokeObjectURL(url)), []);
  useEffect(() => {
    if (access === null) return;
    const controller = new AbortController();
    const { signal } = controller;
    const headers = { "x-firsts-admin": access };
    fetch("/api/firsts", { headers, signal }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      const { entries: list, intro } = readFirstsContent(data.pages);
      const ids = Array.from(new Set(list.flatMap((entry) => entry.photo ? [entry.photo] : [])));
      const loaded = await Promise.all(ids.map(async (id) => {
        const response = await fetch(firstsPhotoUrl(id, true), { headers, signal });
        if (!response.ok) throw new Error("Couldn’t load the draft photos. Try again.");
        return [id, await response.blob()] as const;
      }));
      if (signal.aborted) return;
      setPhotos(Object.fromEntries(loaded.map(([id, blob]) => {
        const url = URL.createObjectURL(blob);
        urls.current.push(url);
        return [id, url];
      })));
      setRevision(data.revision);
      setEntries(list);
      setIntro(intro);
      setNotice("");
    }).catch((error: Error) => {
      if (signal.aborted) return;
      setNotice(error.message);
      setAccess(null);
    });
    return () => controller.abort();
  }, [access]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update(id: string, patch: Partial<First>) {
    setEntries((list) => list?.map((entry) => entry.id === id ? { ...entry, ...patch } : entry) ?? null);
    setNotice("");
    setDirty(true);
  }

  async function upload(id: string, file: File) {
    setBusy(true);
    let source: string | undefined;
    try {
      const prepared = await prepareAlbumPhoto(file);
      if (prepared === file) source = URL.createObjectURL(file);
      const body = source ? await photoJpeg(source) : prepared;
      const response = await fetch("/api/firsts?action=upload", {
        method: "POST", headers: { "x-firsts-admin": access ?? "" }, body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      const url = URL.createObjectURL(body);
      urls.current.push(url);
      setPhotos((current) => ({ ...current, [result.id]: url }));
      update(id, { photo: result.id, x: 0, zoom: 1 });
      setNotice("Photo added. Save draft to keep it.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Couldn’t upload the photo.");
    } finally {
      if (source) URL.revokeObjectURL(source);
      setBusy(false);
    }
  }

  async function save(publish: boolean) {
    setBusy(true);
    try {
      const response = await fetch(`/api/firsts?action=${publish ? "publish" : "save"}`, {
        method: "POST",
        headers: { "x-firsts-admin": access ?? "", "Content-Type": "application/json" },
        body: JSON.stringify({ entries, intro, revision }),
      });
      const result = await response.json();
      if (typeof result.revision === "string") {
        setRevision(result.revision);
        setDirty(false);
      }
      if (!response.ok) throw new Error(result.error);
      setNotice(publish ? "Timeline published." : "Draft saved online.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Couldn’t save the timeline.");
    } finally {
      setBusy(false);
    }
  }

  const status = busy ? "Working…" : notice || (dirty ? "Unsaved changes" : "");
  const timelineActions = entries && (
    <div className="flex flex-wrap justify-center gap-3">
      <button type="button" className={button} disabled={busy || entries.length >= 150} onClick={() => {
        setEntries([...entries, { id: crypto.randomUUID(), title: "", date: "", story: "", frame: "portrait", photo: null, zoom: 1, x: 0 }]);
        setNotice("");
        setPreview(false);
        setDirty(true);
      }}>Add memory</button>
      <button type="button" className={button} disabled={busy} onClick={() => setPreview(!preview)}>{preview ? "Back to editing" : "Preview timeline"}</button>
      <button type="button" className={button} disabled={busy || !dirty} onClick={() => void save(false)}>Save draft</button>
      <button type="button" className={button} disabled={busy} onClick={() => void save(true)}>Publish timeline</button>
    </div>
  );

  return (
    <div className="mt-8">
      {access === null && (
        <form className="mx-auto flex max-w-sm flex-wrap gap-3" onSubmit={(event) => { event.preventDefault(); setAccess(needsKey ? key : ""); }}>
          {needsKey && <label className="w-full text-sm font-medium">Album draft access key
            <input className={field} type="password" value={key} onChange={(event) => setKey(event.target.value)} required />
          </label>}
          <button className={button}>{needsKey ? "Open editor" : "Retry loading"}</button>
        </form>
      )}
      {!entries && access !== null && <p className="text-center">Loading timeline draft…</p>}
      {entries && <>
        {timelineActions}
        <p aria-hidden="true" className="mt-3 text-center text-sm text-dusk-700">{status}</p>
        {preview ? <><FirstsIntro intro={intro} />{entries.length > 0 && <FirstsTimeline entries={entries} draftPhotos={photos} />}</> : (
          <div className="mt-6 space-y-6">
            <label className="block text-sm font-semibold">Page description
              <textarea className={field} rows={4} maxLength={1600} value={intro} disabled={busy} onChange={(event) => {
                setIntro(event.target.value);
                setNotice("");
                setDirty(true);
              }} />
            </label>
            {entries.map((entry) => (
              <fieldset key={entry.id} disabled={busy} className="grid gap-6 rounded-2xl border border-dusk-200 bg-white/60 p-5 md:grid-cols-[1fr_1.4fr]">
                <legend className="px-2 font-serif text-xl">{entry.title || "New memory"}</legend>
                <div className="space-y-3">
                  <InstaxPhoto entry={entry} src={entry.photo ? photos[entry.photo] : undefined} />
                  <label className="block text-sm">Photo
                    <input className={field} type="file" accept={albumPhotoAccept} onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void upload(entry.id, file);
                      event.target.value = "";
                    }} />
                  </label>
                  <label className="block text-sm">Frame
                    <select className={field} value={entry.frame} onChange={(event) => update(entry.id, { frame: event.target.value as First["frame"] })}>
                      <option value="portrait">Portrait Instax</option>
                      <option value="landscape">Landscape Instax</option>
                    </select>
                  </label>
                  <label className="block text-sm">Zoom · {Math.round(entry.zoom * 100)}%
                    <input className="block w-full" type="range" min="1" max="3" step=".05" value={entry.zoom} onChange={(event) => update(entry.id, { zoom: event.target.valueAsNumber })} />
                  </label>
                  <label className="block text-sm">Photo position · left / right
                    <input className="block w-full" type="range" min="-100" max="100" value={entry.x} onChange={(event) => update(entry.id, { x: event.target.valueAsNumber })} />
                  </label>
                </div>
                <div className="space-y-3">
                  <label className="block text-sm">Title<input className={field} value={entry.title} maxLength={120} onChange={(event) => update(entry.id, { title: event.target.value })} /></label>
                  <label className="block text-sm">Month and year<input className={field} type="month" placeholder="YYYY-MM" value={entry.date.length === 10 ? entry.date.slice(0, 7) : entry.date} onChange={(event) => update(entry.id, { date: event.target.value })} /></label>
                  <label className="block text-sm">Short story<textarea className={field} rows={6} maxLength={1600} value={entry.story} onChange={(event) => update(entry.id, { story: event.target.value })} /></label>
                  <button type="button" className="text-sm font-semibold text-dusk-700 underline" onClick={() => {
                    setEntries(entries.filter((item) => item.id !== entry.id));
                    setNotice("");
                    setDirty(true);
                  }}>Remove memory</button>
                </div>
              </fieldset>
            ))}
            {!entries.length && <p className="text-center text-dusk-700">Add a memory to start your timeline.</p>}
          </div>
        )}
        <div className="mt-6">
          {timelineActions}
          <p role="status" className="mt-3 text-center text-sm text-dusk-700">{status}</p>
        </div>
      </>}
      {!entries && notice && <p role="status" className="mt-3 text-center text-sm text-dusk-700">{notice}</p>}
    </div>
  );
}
