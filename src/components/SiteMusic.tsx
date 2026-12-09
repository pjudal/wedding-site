"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

// The site soundtrack: plays once the welcome scene finishes ("We’re getting married!" rolls past), then keeps
// playing while guests move between pages, because it lives in the root layout. One song after the other.
export const playlist = [
  { title: "A Face to Call Home", artist: "John Mayer", src: "/album-a-face-to-call-home.mp3" },
  { title: "Daylight", artist: "Taylor Swift", src: "/music-daylight.mp3" },
];

// No music on the standalone photo pages (QR upload, gallery, projector, photo tools) or the admin pages.
const QUIET = ["/share", "/gallery", "/live", "/photo-admin", "/photo-cards", "/admin", "/rsvp-admin", "/album-admin"];

let audio: HTMLAudioElement | null = null;
let track = 0;
let started = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function player() {
  if (audio || typeof window === "undefined") return audio;
  audio = new Audio(playlist[0].src);
  audio.preload = "none";
  audio.addEventListener("play", notify);
  audio.addEventListener("pause", notify);
  audio.addEventListener("ended", () => {
    if (track + 1 >= playlist.length) {
      // Both songs done: rewind to the first one, paused, so the button can start them again.
      load(0);
      return;
    }
    load(track + 1);
    void audio?.play().catch(() => {});
  });
  // A missing or broken file skips to the next song instead of leaving the site silent.
  audio.addEventListener("error", () => {
    if (!started || track + 1 >= playlist.length) return;
    load(track + 1);
    void audio?.play().catch(() => {});
  });
  return audio;
}

function load(next: number) {
  const element = player();
  if (!element) return;
  track = next;
  element.src = playlist[next].src;
  notify();
}

/**
 * Call from inside a tap, click or key press (the welcome drag). Phones, iPhones especially, only let a page start
 * sound later if it has already called play() during a real user gesture. The welcome’s ending is an animation,
 * not a gesture, so the drag "unlocks" the player here and startSiteMusic() can play afterwards.
 */
export function unlockSiteMusic() {
  const element = player();
  if (!element || started || !element.paused) return;
  element.muted = true;
  const attempt = element.play();
  element.pause();
  element.muted = false;
  void attempt?.catch(() => {});
}

/** Starts the soundtrack from the first song. Called when the welcome scene finishes. */
export function startSiteMusic() {
  const element = player();
  if (!element || started) return;
  started = true;
  element.currentTime = 0;
  void element.play().catch(() => {
    // Autoplay blocked: the music button still lets guests start it.
    notify();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const snapshot = () => `${track}:${audio && !audio.paused ? "playing" : "paused"}`;

export function SiteMusic() {
  const pathname = usePathname();
  const quiet = QUIET.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const state = useSyncExternalStore(subscribe, snapshot, () => "0:paused");
  const playing = state.endsWith("playing");
  const song = playlist[Number(state.split(":")[0])];

  // Leaving for a quiet page (for example the photo admin) stops the music.
  useEffect(() => {
    if (quiet) audio?.pause();
  }, [quiet]);

  if (quiet) return null;

  return (
    <button
      type="button"
      onClick={() => {
        const element = player();
        if (!element) return;
        started = true;
        if (element.paused) void element.play().catch(() => {});
        else element.pause();
      }}
      aria-label={playing ? `Pause music: ${song.title} by ${song.artist}` : `Play music: ${song.title} by ${song.artist}`}
      title={`${song.title} · ${song.artist}`}
      className="fixed bottom-4 right-4 z-40 flex size-12 cursor-pointer items-center justify-center rounded-full bg-butter-200 text-dusk-900 shadow-lg ring-1 ring-dusk-900/10 transition-colors hover:bg-butter-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dusk-700 sm:bottom-6 sm:right-6"
    >
      {playing ? (
        <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
          {[0, 1, 2].map((bar) => (
            <span key={bar} className="site-music-bar w-[3px] rounded-full bg-current" style={{ animationDelay: `${bar * -0.35}s` }} />
          ))}
        </span>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor">
          <path d="M9 18.5a2.5 2.5 0 1 1-1-2V6l11-2v11.5a2.5 2.5 0 1 1-1-2V7.2l-9 1.6Z" />
        </svg>
      )}
    </button>
  );
}
