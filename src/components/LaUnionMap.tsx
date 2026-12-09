import Image from "next/image";
import postcard from "@/assets/la-union-watercolor-postcard.webp";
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
  { id: "bulod", name: "Bulod", pin: { x: 34, y: 86 }, mapsUrl: site.mapsUrl },
];

function MapPin({ venue }: { venue: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 48" className="h-7 w-6 overflow-visible drop-shadow-[0_0_4px_#ffe5a0]">
      <ellipse cx="20" cy="44" rx="8" ry="2.5" fill="#344f65" opacity=".22" />
      <path d="M22 28 20 44" stroke="#455563" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 29 20 40" stroke="#e8e5dd" strokeWidth="1" strokeLinecap="round" />
      <circle cx="23" cy="18" r="13" fill={venue ? "#a96343" : "#476984"} stroke="#fff0bd" strokeWidth="2.5" />
      <path d="M14 16q1-5 6-6" fill="none" stroke="#fff0bd" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      {venue && <path d="m23 24-5-5c-3-4 2-6 5-3 3-3 8-1 5 3Z" fill="#ffe5a0" />}
    </svg>
  );
}

export function LaUnionMap() {
  return (
    <figure className="mx-auto mt-10 max-w-5xl">
      <div className="relative md:grid md:grid-cols-[1fr_2fr_1fr]">
        <div className="relative mx-auto w-full max-w-lg bg-cream shadow-lg md:col-start-2">
          <div className="relative aspect-[2/3]">
            <Image
              src={postcard}
              alt="Watercolor postcard of the La Union coast"
              fill
              sizes="(min-width: 768px) 50vw, 92vw"
              className="object-cover"
            />
            {places.map(({ id, name, pin }, index) => (
              <div key={id}>
                <span aria-hidden="true" style={{
                  top: `${pin.y}%`,
                  left: index % 2 ? 0 : `${pin.x}%`,
                  right: index % 2 ? `${100 - pin.x}%` : 0,
                }} className="absolute hidden border-t-2 border-dashed border-[#ffe5a0] drop-shadow-[0_1px_2px_#344f65] md:block" />
                <a
                  href={`#la-union-${id}`}
                  aria-label={`View ${name} details`}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  className="absolute z-10 grid size-11 -translate-x-1/2 -translate-y-full place-items-end justify-items-center rounded-md hover:scale-110 focus-visible:outline-2 focus-visible:outline-dusk-950"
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
                className={`scroll-mt-24 bg-cream p-2 shadow-sm target:ring-2 target:ring-butter-400 focus-visible:outline-2 focus-visible:outline-dusk-700 md:absolute md:w-1/4 md:-translate-y-1/2 ${index % 2 ? "md:left-0" : "md:right-0"}`}
              >
                <a
                  href={place.mapsUrl}
                  className="flex min-h-11 items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-dusk-700"
                  aria-label={`${place.name} on Google Maps`}
                >
                  {photo && <Image src={photo.image} alt={photo.alt} sizes="80px" className="aspect-square w-16 shrink-0 object-cover lg:w-20" />}
                  <div className="min-w-0 py-1">
                    <span className="block font-serif text-xl font-semibold leading-tight text-dusk-900">{place.name}</span>
                    {"price" in place && (
                      <span aria-label={place.price === 1 ? "Budget-friendly" : "Moderate price"} className="mr-2 text-xs font-semibold text-dusk-900">
                        {"₱".repeat(place.price)}
                      </span>
                    )}
                    <span className="text-xs text-dusk-700 underline underline-offset-2">Google Maps</span>
                  </div>
                </a>
                {"photoCredit" in place && <a href={place.photoCredit.href} className="mt-1 block text-xs text-dusk-700 underline underline-offset-2">Photo: {place.photoCredit.name}</a>}
              </li>
            );
          })}
        </ol>
      </div>
      <figcaption className="mt-3 text-center text-xs text-dusk-700">Illustrated map, not to scale. Select a pin to find its location card. ₱ Budget-friendly · ₱₱ Moderate. Price tiers are estimates.</figcaption>
    </figure>
  );
}
