"use client";

import { useState } from "react";
import Image from "next/image";
import terrain from "@/assets/la-union-terrain.webp";
import alpas from "@/assets/la-union-alpas.webp";
import coffee from "@/assets/la-union-coffee.webp";
import gefseis from "@/assets/la-union-gefseis.webp";
import watchtower from "@/assets/la-union-watchtower.webp";
import forest from "@/assets/la-union-forest.webp";
import agoo from "@/assets/la-union-agoo.webp";
import temple from "@/assets/la-union-temple.webp";
import patio from "@/assets/la-union-patio.webp";
import bulod from "@/assets/bulod-entrance.webp";
import { laUnionFavorites, site } from "@/content";

const photos: Record<string, { image: typeof alpas; alt: string }> = {
  watchtower: { image: watchtower, alt: "Looking up through the stone walls of Baluarte Watchtower" },
  almeida: { image: forest, alt: "A road beneath the tree canopy at Almeida Man Made Forest" },
  "ma-cho": { image: temple, alt: "The red roofs and entrance of Ma-Cho Temple" },
  agoo: { image: agoo, alt: "A grove of tall trees at Agoo Eco Park" },
  patio: { image: patio, alt: "The dining area at Patio del Sol Seafood Restaurant" },
  bulod: { image: bulod, alt: "The entrance sign at Bulod" },
  alpas: { image: alpas, alt: "Alpas Coffee and Plant Studio’s thatched café and garden seating" },
  coffee: { image: coffee, alt: "The Coffee Library’s two-storey wooden café in San Juan" },
  gefseis: { image: gefseis, alt: "Baklava served at Gefseis Greek Grill" },
};

const destinations = [
  { id: "watchtower", name: "Baluarte Watchtower", description: "A stone watchtower on the coast of Luna.", pin: { x: 53, y: 8 }, mapsUrl: "https://maps.app.goo.gl/rd5aE1gddcX5Qedt9", side: "right" },
  { id: "almeida", name: "Almeida Man Made Forest", description: "A wooded stop in Balaoan.", pin: { x: 56, y: 18 }, mapsUrl: "https://maps.app.goo.gl/3J7aiaUrfcPVZokm6", side: "left" },
  { id: "ma-cho", name: "Ma-Cho Temple", description: "A Taoist temple in San Fernando.", pin: { x: 47, y: 36 }, mapsUrl: "https://maps.app.goo.gl/G9txotumWAJccuoKA", side: "right" },
  { id: "agoo", name: "Agoo Eco Park", description: "A coastal park in Agoo.", pin: { x: 22, y: 91 }, mapsUrl: "https://maps.app.goo.gl/TxLQ24vYsw6VdDuU7", side: "left" },
];

const places = [
  ...laUnionFavorites.map((place, index) => ({ ...place, side: index % 2 ? "left" : "right" })),
  { id: "bulod", name: "Bulod", description: "Our seaside wedding venue in Caba.", pin: { x: 34, y: 86 }, mapsUrl: site.mapsUrl, side: "right" },
  ...destinations,
].sort((a, b) => a.pin.y - b.pin.y);

const zones = [
  { label: "Pebbles", x: 58, y: 2.7 },
  { label: "Watchtower", x: 49, y: 11.3 },
  { label: "Forest", x: 89, y: 14.2 },
  { label: "Bakehouse", x: 67, y: 25 },
  { label: "Surf\nCamp", x: 34, y: 27.5 },
  { label: "Temple", x: 57, y: 38 },
  { label: "Military", x: 35, y: 46.5 },
  { label: "Lookout", x: 85, y: 47.5 },
  { label: "Vineyards", x: 47, y: 67.7 },
  { label: "Pine Grove", x: 38, y: 92.8 },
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
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null);

  return (
    <figure className="mx-auto mt-10 max-w-5xl">
      <h3 className="mx-auto w-full max-w-lg border border-[#46694d] bg-[#142a20] px-4 py-3 font-mono text-sm font-semibold text-[#b9eca7] sm:text-base lg:w-1/2">
        Select your deployment location
      </h3>
      <div className="relative lg:grid lg:grid-cols-[1fr_2fr_1fr]">
        <div className="relative mx-auto w-full max-w-lg bg-dusk-950 shadow-lg lg:col-start-2">
          <div className="relative aspect-[2/3]">
            <Image
              src={terrain}
              alt="Top-down terrain illustration of the La Union coast"
              fill
              sizes="(min-width: 1024px) 50vw, 92vw"
              className="object-cover"
            />
            {zones.map(({ label, x, y }) => (
              <div
                key={label}
                style={{ left: `${x}%`, top: `${y}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-pre text-center font-mono text-[clamp(0.55rem,1.35vw,0.8rem)] font-semibold leading-tight text-white [text-shadow:0_1px_3px_#000,0_0_4px_#000]"
              >
                {label}
              </div>
            ))}
            {places.map(({ id, name, pin, side }) => (
              <div key={id}>
                <span aria-hidden="true" style={{
                  top: `${pin.y}%`,
                  left: side === "left" ? "-1rem" : `${pin.x}%`,
                  right: side === "left" ? `${100 - pin.x}%` : "-1rem",
                }} className="absolute hidden border-t-2 border-dashed border-[#ffe5a0] drop-shadow-[0_1px_2px_#344f65] lg:block" />
                <a
                  href={`#la-union-${id}`}
                  aria-label={`View ${name} details`}
                  aria-current={selectedPlace === id ? "location" : undefined}
                  onClick={(event) => {
                    if (!window.matchMedia("(min-width: 64rem)").matches ||
                        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    setSelectedPlace(id);
                  }}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  className="absolute z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md hover:scale-110 focus-visible:outline-2 focus-visible:outline-dusk-950"
                >
                  <MapPin venue={id === "bulod"} />
                </a>
              </div>
            ))}
          </div>
        </div>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:contents">
          {places.map((place) => {
            const photo = photos[place.id];
            return (
              <li
                key={place.id}
                id={`la-union-${place.id}`}
                tabIndex={-1}
                style={{ top: `${place.pin.y}%` }}
                className={`scroll-mt-24 bg-cream p-2 shadow-sm lg:p-1.5 target:ring-2 target:ring-butter-400 focus-visible:outline-2 focus-visible:outline-dusk-700 lg:absolute lg:w-[calc(25%_-_1rem)] lg:-translate-y-1/2 ${place.side === "left" ? "lg:left-0" : "lg:right-0"} ${selectedPlace === place.id ? "lg:ring-2 lg:ring-butter-400 lg:shadow-[0_0_18px_#ebc94f]" : ""}`}
              >
                <div className="flex items-start gap-2 lg:gap-1.5">
                  <Image src={photo.image} alt={photo.alt} sizes="(min-width: 1024px) 64px, 48px" className="aspect-square w-12 shrink-0 object-cover lg:w-16" />
                  <div className="min-w-0 py-1 lg:py-0">
                    <h3 className="font-serif text-lg font-semibold leading-tight text-dusk-900 lg:text-base lg:leading-none">
                      {place.name}{"price" in place && <span className="whitespace-nowrap"> ({"₱".repeat(place.price)})</span>}
                    </h3>
                    <a href={place.mapsUrl} className="block text-xs leading-tight text-dusk-700 underline underline-offset-2" aria-label={`${place.name} on Google Maps`}>Google Maps</a>
                    <p className="mt-1 text-xs leading-snug text-dusk-700 lg:text-[11px] lg:leading-tight">{place.description}</p>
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
