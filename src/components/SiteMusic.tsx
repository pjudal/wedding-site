"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// The site soundtrack: plays once the welcome scene finishes ("We’re getting married!" rolls past), then keeps
// playing while guests move between pages, because it lives in the root layout. The playlist repeats in order.
export const playlist = [
  { title: "A Face to Call Home", artist: "John Mayer", src: "/album-a-face-to-call-home.mp3" },
  { title: "Daylight", artist: "Taylor Swift", src: "/music-daylight.mp3" },
];

// No music on the standalone photo pages (QR upload, gallery, projector, photo tools) or the admin pages.
const QUIET = ["/share", "/gallery", "/live", "/photo-admin", "/photo-cards", "/admin", "/rsvp-admin", "/album-admin", "/firsts-admin"];

// Where the music was, so a full page reload (for example right after a new version of the site goes live) can pick
// up at the same song and second, with a gesture fallback when autoplay is blocked.
const positionKey = "site-music-position";

let audio: HTMLAudioElement | null = null;
let track = 0;
let started = false;
let pendingSeek = 0;
let wantsPlayback = true;
let lastPositionSave = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function remember() {
  if (!audio) return;
  try {
    sessionStorage.setItem(positionKey, JSON.stringify({ track, time: pendingSeek || audio.currentTime, playing: wantsPlayback }));
    lastPositionSave = performance.now();
  } catch {
    // Only matters after a reload.
  }
}

function player() {
  if (audio || typeof window === "undefined") return audio;
  audio = new Audio();
  audio.preload = "none";
  try {
    const saved = JSON.parse(sessionStorage.getItem(positionKey) ?? "null");
    if (saved && Number.isInteger(saved.track) && playlist[saved.track] && Number.isFinite(saved.time)) {
      track = saved.track;
      pendingSeek = saved.time;
      started = true;
      wantsPlayback = saved.playing !== false;
      // Load just enough to show the song length on the progress bar.
      audio.preload = "metadata";
    }
  } catch {
    // Start from the top.
  }
  audio.src = playlist[track].src;
  for (const event of ["play", "pause", "durationchange", "seeked"]) audio.addEventListener(event, notify);
  audio.addEventListener("loadedmetadata", () => {
    if (pendingSeek && audio) audio.currentTime = Math.min(pendingSeek, audio.duration - 1);
    pendingSeek = 0;
  });
  audio.addEventListener("timeupdate", () => {
    if (performance.now() - lastPositionSave >= 5000) remember();
    notify();
  });
  audio.addEventListener("ended", () => {
    if (wantsPlayback) load(track + 1, true);
  });
  // A missing or broken file skips to the next song instead of leaving the site silent.
  audio.addEventListener("error", () => {
    if (started && track + 1 < playlist.length) load(track + 1, true);
  });
  return audio;
}

function load(next: number, play: boolean) {
  const element = player();
  if (!element) return;
  track = (next + playlist.length) % playlist.length;
  pendingSeek = 0;
  element.src = playlist[track].src;
  remember();
  notify();
  if (play) void element.play().catch(() => notify());
}

/**
 * Call from inside a tap, click or key press (the welcome drag). Phones, iPhones especially, only let a page start
 * sound later if it has already called play() during a real user gesture. The welcome’s ending is an animation,
 * not a gesture, so the drag "unlocks" the player here and startSiteMusic() can play afterwards.
 */
export function unlockSiteMusic() {
  const element = player();
  if (!element || started || !element.paused) return;
  // Buffer during the welcome animation so playback has a head start.
  element.preload = "auto";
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
  wantsPlayback = true;
  if (element.currentTime > 0) element.currentTime = 0;
  void element.play().catch(() => {
    // Autoplay blocked: the music button still lets guests start it.
    notify();
  });
}

function togglePlay() {
  const element = player();
  if (!element) return;
  started = true;
  wantsPlayback = element.paused;
  remember();
  if (wantsPlayback) void element.play().catch(() => {});
  else element.pause();
}

function skip(direction: 1 | -1) {
  const element = player();
  if (!element) return;
  const playing = !element.paused;
  // Back: restart the song if it’s more than a few seconds in, otherwise go to the previous one.
  if (direction === -1 && (element.currentTime > 3 || track === 0)) {
    element.currentTime = 0;
    return;
  }
  started = true;
  load(track + direction, playing);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const snapshot = () => [
  track,
  audio && !audio.paused ? 1 : 0,
  Math.floor(audio?.currentTime ?? 0),
  Number.isFinite(audio?.duration) ? Math.floor(audio!.duration) : 0,
].join(":");

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function SkipIcon({ back }: { back?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-4 ${back ? "-scale-x-100" : ""}`} fill="currentColor">
      <path d="M5 5.5v13l9-6.5Zm10 0h3v13h-3Z" />
    </svg>
  );
}

function PlayIcon({ playing, className }: { playing: boolean; className: string }) {
  return playing
    ? <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M7 5h3.5v14H7Zm6.5 0H17v14h-3.5Z" /></svg>
    : <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M8 5.5v13l10.5-6.5Z" /></svg>;
}

export function SiteMusic() {
  const pathname = usePathname();
  const quiet = QUIET.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const state = useSyncExternalStore(subscribe, snapshot, () => "0:0:0:0");
  const [current, isPlaying, time, duration] = state.split(":").map(Number);
  const playing = isPlaying === 1;
  const song = playlist[current];
  // Touch screens can’t hover, so there a tap on the round button opens the controls instead.
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (quiet) {
      audio?.pause();
      return;
    }
    const element = player();
    if (!element) return;
    notify();

    const resume = (event?: Event) => {
      if (!wantsPlayback || !element.paused || (event?.target instanceof Node && box.current?.contains(event.target))) return;
      if (pathname === "/") {
        try {
          if (sessionStorage.getItem("wedding-welcome-completed") !== "yes") return;
        } catch {
          if (!started) return;
        }
        if (document.querySelector(".welcome-dialog[open]")) return;
      }
      started = true;
      void element.play().catch(() => notify());
    };

    resume();
    document.addEventListener("click", resume);
    document.addEventListener("keydown", resume);
    window.addEventListener("pagehide", remember);
    return () => {
      document.removeEventListener("click", resume);
      document.removeEventListener("keydown", resume);
      window.removeEventListener("pagehide", remember);
    };
  }, [pathname, quiet]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  if (quiet) return null;

  const label = `${song.title} by ${song.artist}`;
  const control = "grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-dusk-900 transition-colors hover:bg-butter-200 focus-visible:outline-2 focus-visible:outline-dusk-700";

  return (
    <div ref={box} className="group fixed bottom-4 right-4 z-40 flex items-center gap-2 sm:bottom-6 sm:right-6">
      <div
        role="group"
        aria-label="Music controls"
        className={`w-[min(18rem,calc(100vw-6rem))] rounded-2xl bg-cream/95 px-3 py-2 text-dusk-900 shadow-lg ring-1 ring-dusk-900/10 backdrop-blur transition-[opacity,translate] duration-200 ${open
          ? "visible translate-x-0 opacity-100"
          : "invisible translate-x-2 opacity-0 group-hover:visible group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-x-0 group-focus-within:opacity-100"}`}
      >
        <p className="truncate text-sm font-semibold" title={label}>
          {song.title} <span className="font-normal text-dusk-700">· {song.artist}</span>
        </p>
        <div className="mt-1 flex items-center gap-1">
          <button type="button" aria-label="Previous song" className={control} onClick={() => skip(-1)}><SkipIcon back /></button>
          <button type="button" aria-label={playing ? "Pause" : "Play"} className={control} onClick={togglePlay}>
            <PlayIcon playing={playing} className="size-4" />
          </button>
          <button type="button" aria-label="Next song" className={control} onClick={() => skip(1)}><SkipIcon /></button>
          <span className="ml-1 w-8 shrink-0 text-right text-xs tabular-nums text-dusk-700">{clock(time)}</span>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={1}
            value={Math.min(time, duration || 0)}
            disabled={!duration}
            aria-label={`Song position, ${clock(time)} of ${clock(duration)}`}
            className="min-w-0 flex-1 cursor-pointer accent-dusk-700 disabled:cursor-default disabled:opacity-40"
            onChange={(event) => {
              if (audio) audio.currentTime = Number(event.target.value);
              notify();
            }}
          />
          <span className="w-8 shrink-0 text-xs tabular-nums text-dusk-700">{duration ? clock(duration) : "-:--"}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          if (window.matchMedia("(hover: hover)").matches) togglePlay();
          else setOpen(!open);
        }}
        aria-label={playing ? `Pause music: ${label}` : `Play music: ${label}`}
        aria-expanded={open}
        title={`${song.title} · ${song.artist}`}
        className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-butter-200 text-dusk-900 shadow-lg ring-1 ring-dusk-900/10 transition-colors hover:bg-butter-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dusk-700"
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
    </div>
  );
}
