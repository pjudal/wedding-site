import type { Metadata } from "next";
import { FirstsEditor } from "@/components/FirstsEditor";

export const metadata: Metadata = {
  title: "Firsts & Favorites admin",
  robots: { index: false, follow: false },
};

export default function FirstsAdminPage() {
  return (
    <main className="min-h-[75svh] bg-cream px-5 pt-24 pb-16">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-center font-serif text-5xl text-dusk-900">Firsts &amp; Favorites admin</h1>
        <p className="mt-3 text-center text-dusk-700">Add memories as you go. The timeline displays the oldest date first.</p>
        <FirstsEditor needsKey={Boolean(process.env.ALBUM_DRAFT_KEY)} />
      </div>
    </main>
  );
}
