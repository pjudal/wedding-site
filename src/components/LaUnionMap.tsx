import Image from "next/image";
import terrain from "@/assets/la-union-terrain.webp";
import alpas from "@/assets/la-union-alpas.webp";
import coffee from "@/assets/la-union-coffee.webp";
import gefseis from "@/assets/la-union-gefseis.webp";
import { laUnionFavorites, site } from "@/content";

const photos: Partial<Record<string, { image: typeof alpas; alt: string }>> = {
  alpas: { image: alpas, alt: "Alpas Coffee and Plant Studio’s thatched café and garden seating" },
  coffee: { image: coffee, alt: "The Coffee Library’s two-storey wooden café in San Juan" },
  gefseis: { image: gefseis, alt: "Baklava served at Gefseis Greek Grill" },
};

const places = [
  ...laUnionFavorites,
  { id: "bulod", name: "Bulod", description: "Our seaside wedding venue in Caba.", pin: { x: 34, y: 86 }, mapsUrl: site.mapsUrl },
];

const zones = [
  { label: "Bacnotan", x: 71, y: 17 },
  { label: "Tangadan Falls", locality: "San Gabriel", x: 83, y: 30 },
  { label: "Urbiztondo Beach", x: 24, y: 49 },
  { label: "Poro Point", x: 24, y: 65 },
  { label: "Bauang", x: 66, y: 78 },
  { label: "Caba", x: 53, y: 91 },
  { label: "West Philippine Sea", x: 23, y: 32 },
  { label: "Surfing Zone", locality: "San Juan", x: 76, y: 42 },
  { label: "Military", locality: "San Fernando", x: 70, y: 67 },
];

function MapPin({ venue }: { venue: boolean }) {
  const color = venue ? "#a3ed8e" : "#ff985c";
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={`size-7 overflow-visible ${venue ? "drop-shadow-[0_0_5px_#a3ed8e]" : "drop-shadow-[0_0_5px_#ff985c]"}`}>
      <circle cx="16" cy="16" r="13" fill={color} fillOpacity=".25" stroke={color} strokeWidth="2" />
      {venue
        ? <path d="m16 22-5-5c-3-4 2-6 5-3 3-3 8-1 5 3Z" fill={color} />
        : <path d="M12 22V10h9l-2 3 2 3h-9" fill="none" stroke="#fff0d5" strokeWidth="1.5" strokeLinejoin="round" />}
    </svg>
  );
}

export function LaUnionMap() {
  return (
    <figure className="mx-auto mt-10 max-w-5xl">
      <h3 className="mx-auto w-full max-w-lg border border-[#46694d] bg-[#142a20] px-4 py-3 font-mono text-sm font-semibold text-[#b9eca7] sm:text-base md:w-1/2">
        Select your deployment location
      </h3>
      <div className="relative md:grid md:grid-cols-[1fr_2fr_1fr]">
        <div className="relative mx-auto w-full max-w-lg bg-dusk-950 shadow-lg md:col-start-2">
          <div className="relative aspect-[2/3]">
            <Image
              src={terrain}
              alt="Top-down terrain illustration of the La Union coast"
              fill
              sizes="(min-width: 768px) 50vw, 92vw"
              className="object-cover"
            />
            {zones.map(({ label, locality, x, y }) => (
              <div
                key={label}
                style={{ left: `${x}%`, top: `${y}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-center text-cream [text-shadow:0_1px_3px_#000,0_0_4px_#000]"
              >
                <span className="block font-mono text-[clamp(0.55rem,1.35vw,0.8rem)] font-semibold">{label}</span>
                {locality && <span className="block font-mono text-[0.6rem] text-cream/90">{locality}</span>}
              </div>
            ))}
            {places.map(({ id, name, pin }, index) => (
              <div key={id}>
                <span aria-hidden="true" style={{
                  top: `${pin.y}%`,
                  left: index % 2 ? "-1rem" : `${pin.x}%`,
                  right: index % 2 ? `${100 - pin.x}%` : "-1rem",
                }} className="absolute hidden border-t-2 border-dashed border-[#ffe5a0] drop-shadow-[0_1px_2px_#344f65] md:block" />
                <a
                  href={`#la-union-${id}`}
                  aria-label={`View ${name} details`}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  className="absolute z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md hover:scale-110 focus-visible:outline-2 focus-visible:outline-dusk-950"
                >
                  <MapPin venue={id === "bulod"} />
                </a>
              </div>
            ))}
          </div>
        </div>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 md:contents">
          {places.map((place, index) => {
            const photo = photos[place.id];
            return (
              <li
                key={place.id}
                id={`la-union-${place.id}`}
                tabIndex={-1}
                style={{ top: `${place.pin.y}%` }}
                className={`scroll-mt-24 bg-cream p-2 shadow-sm target:ring-2 target:ring-butter-400 focus-visible:outline-2 focus-visible:outline-dusk-700 md:absolute md:w-[calc(25%_-_1rem)] md:-translate-y-1/2 ${index % 2 ? "md:left-0" : "md:right-0"}`}
              >
                <div className="flex items-start gap-2">
                  {photo && <Image src={photo.image} alt={photo.alt} sizes="64px" className="aspect-square w-12 shrink-0 object-cover lg:w-16" />}
                  <div className="min-w-0 py-1">
                    <h3 className="font-serif text-lg font-semibold leading-tight text-dusk-900">
                      {place.name}{"price" in place && <span className="whitespace-nowrap"> ({"₱".repeat(place.price)})</span>}
                    </h3>
                    <a href={place.mapsUrl} className="text-xs text-dusk-700 underline underline-offset-2" aria-label={`${place.name} on Google Maps`}>Google Maps</a>
                    <p className="mt-1 text-xs leading-snug text-dusk-700">{place.description}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <figcaption className="mt-3 text-center text-xs text-dusk-700">Illustrated map with approximate zones. Select a pin to find its location card. ₱ Budget-friendly · ₱₱ Moderate · ₱₱₱ Higher-priced. Price tiers are estimates.</figcaption>
    </figure>
  );
}
