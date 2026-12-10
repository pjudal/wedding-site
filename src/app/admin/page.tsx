import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Wedding admin",
  robots: { index: false, follow: false },
};

const shortcuts = [
  { href: "/firsts-admin", title: "Our Favorite Firsts", description: "Edit memories, frame photos, and publish the story timeline." },
  { href: "/rsvp-admin", title: "RSVP questions", description: "Edit, preview, and publish the RSVP form." },
  { href: "/album-admin", title: "Us, Lately album", description: "Arrange pages and publish the photo album." },
  { href: "/photo-admin", title: "Guest photo admin", description: "Manage guest uploads and open the live slideshow." },
  { href: "/photo-cards", title: "Photo QR cards", description: "Print the table cards guests use to share photos." },
];

export default function AdminPage() {
  return (
    <main className="min-h-[75svh] bg-cream px-4 pb-16 pt-24 sm:pt-28">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-center font-serif text-5xl text-dusk-900 sm:text-6xl">Wedding admin</h1>
        <nav aria-label="Admin shortcuts" className="mt-8">
          <ul className="grid gap-4 sm:grid-cols-2">
            {shortcuts.map(({ href, title, description }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex h-full items-center gap-4 rounded-2xl border border-dusk-200 bg-white p-5 text-dusk-950 transition hover:border-dusk-500 hover:bg-butter-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dusk-700"
                >
                  <span className="flex-1">
                    <span className="block font-serif text-2xl">{title}</span>
                    <span className="mt-1 block text-sm text-dusk-700">{description}</span>
                  </span>
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-butter-200 group-hover:bg-butter-400">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
