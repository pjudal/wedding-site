import { firstsPhotoUrl, sortFirsts, type First } from "@/lib/firsts";

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  year: "numeric", month: "long", timeZone: "UTC",
});

export function InstaxPhoto({ entry, src }: { entry: First; src?: string }) {
  const position = (100 - entry.x) / 2;
  return (
    <figure className={`mx-auto w-full bg-[#fffdf8] p-3 pb-10 shadow-md ring-1 ring-dusk-100 ${entry.frame === "portrait" ? "max-w-64" : "max-w-96"}`}>
      <div className={`overflow-hidden bg-dusk-50 ${entry.frame === "portrait" ? "aspect-[3/4]" : "aspect-[4/3]"}`}>
        {src ? (
          // Draft photos use object URLs and published images are already resized.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={entry.title ? `Photo for ${entry.title}` : "Memory photo"}
            loading="lazy"
            className="size-full object-cover"
            style={{ objectPosition: `${position}% 50%`, transformOrigin: `${position}% 50%`, transform: `scale(${entry.zoom})` }}
          />
        ) : <div className="grid h-full place-items-center text-sm text-dusk-700">Photo preview</div>}
      </div>
    </figure>
  );
}

export function FirstsTimeline({ entries, draftPhotos }: { entries: First[]; draftPhotos?: Record<string, string> }) {
  return (
    <ol className="relative mx-auto mt-12 max-w-4xl space-y-14 border-l border-dusk-300 pl-6 md:border-0 md:pl-0 md:before:absolute md:before:inset-y-0 md:before:left-1/2 md:before:w-px md:before:bg-dusk-300">
      {sortFirsts(entries).map((entry) => (
        <li key={entry.id} className="group relative grid items-center gap-6 md:grid-cols-2 md:gap-16">
          <span aria-hidden="true" className="absolute -left-6 top-4 size-3 -translate-x-1/2 rounded-full bg-butter-400 ring-4 ring-cream md:top-1/2 md:left-1/2" />
          <div className="md:group-even:col-start-2 md:group-even:row-start-1">
            <InstaxPhoto entry={entry} src={entry.photo ? draftPhotos ? draftPhotos[entry.photo] : firstsPhotoUrl(entry.photo) : undefined} />
          </div>
          <div className="md:group-even:col-start-1 md:group-even:row-start-1 md:group-even:text-right">
            <h2 className="font-serif text-3xl text-dusk-950 md:text-4xl">{entry.title || "Untitled memory"}</h2>
            {entry.date && <time dateTime={entry.date.slice(0, 7)} className="mt-1 block text-xs font-semibold tracking-widest text-dusk-700">{dateFormat.format(new Date(`${entry.date.slice(0, 7)}-01T00:00:00Z`))}</time>}
            <p className="mt-4 leading-relaxed whitespace-pre-wrap text-dusk-800">{entry.story}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function FirstsIntro({ intro }: { intro: string }) {
  if (!intro.trim()) return null;
  return <p className="mx-auto mt-6 max-w-2xl text-center leading-relaxed whitespace-pre-line text-dusk-700">{intro}</p>;
}
