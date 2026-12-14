"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { startSiteMusic, unlockSiteMusic } from "./SiteMusic";
import { WelcomeGetaway } from "./WelcomeGetaway";
import { WelcomeSurfer } from "./WelcomeSurfer";

const start = 20;
const pjPosition = 75;
// Allow room for Jedah’s board and hair, PJ’s head, and the bobbing motion.
const characterSpacing = 0.65;
const welcomeKey = "wedding-welcome-completed";

let completedThisVisit = false;

export function Welcome() {
  const dialog = useRef<HTMLDialogElement>(null);
  const course = useRef<HTMLDivElement>(null);
  const surfer = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drag = useRef<{ id: number; startX: number; startPosition: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [position, setPosition] = useState(start);
  const [arrived, setArrived] = useState(false);
  const [gettingAway, setGettingAway] = useState(false);
  const [landingPosition, setLandingPosition] = useState(pjPosition - 24 * characterSpacing);
  const visiblePosition = Math.min(position, landingPosition);
  const progress = Math.round(((visiblePosition - start) / (landingPosition - start)) * 100);

  useEffect(() => {
    const scene = course.current;
    const character = surfer.current;
    if (!scene || !character) return;

    function updateLandingPosition() {
      if (!scene || !character || !scene.clientWidth) return;
      setLandingPosition(pjPosition - (character.offsetWidth / scene.clientWidth) * 100 * characterSpacing);
    }

    const observer = new ResizeObserver(updateLandingPosition);
    observer.observe(scene);
    observer.observe(character);
    updateLandingPosition();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let completed = completedThisVisit;
    try {
      completed ||= sessionStorage.getItem(welcomeKey) === "yes";
    } catch {
      // Keep the welcome usable when browser storage is unavailable.
    }
    const screen = dialog.current;
    let cancelled = false;
    let loadTimeout: ReturnType<typeof setTimeout> | undefined;

    async function showWelcome() {
      if (!completed && screen) {
        const images = Array.from(screen.querySelectorAll("image[href]"), (svgImage) => {
          const image = new Image();
          image.src = svgImage.getAttribute("href")!;
          return image.decode();
        });
        await Promise.race([
          Promise.allSettled(images),
          new Promise<void>((resolve) => { loadTimeout = setTimeout(resolve, 4000); }),
        ]);
        clearTimeout(loadTimeout);
        if (cancelled) return;
        screen.showModal();
        screen.querySelector("h1")?.focus({ preventScroll: true });
      } else {
        // Returning visitors can skip the intro as soon as session storage is checked.
        await Promise.resolve();
      }
      if (!cancelled) setLoading(false);
    }

    void showWelcome();
    return () => {
      cancelled = true;
      clearTimeout(loadTimeout);
      if (timer.current) clearTimeout(timer.current);
      screen?.close();
    };
  }, []);

  function moveTowardPj(next: number) {
    if (timer.current) return;
    setPosition(Math.min(landingPosition, Math.max(start, next)));
    if (next < landingPosition) return;
    setArrived(true);
    completedThisVisit = true;
    try {
      sessionStorage.setItem(welcomeKey, "yes");
    } catch {
      // In-memory state still remembers completion during navigation.
    }
    timer.current = setTimeout(() => {
      if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        closeWelcome();
        return;
      }
      setGettingAway(true);
    }, 650);
  }

  function closeWelcome() {
    dialog.current?.close();
    startSiteMusic();
    document.getElementById("top")?.focus({ preventScroll: true });
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (arrived || !event.isPrimary || event.button !== 0) return;
    unlockSiteMusic();
    drag.current = { id: event.pointerId, startX: event.clientX, startPosition: visiblePosition };
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    const width = course.current?.clientWidth;
    if (!active || active.id !== event.pointerId || !width) return;
    moveTowardPj(active.startPosition + ((event.clientX - active.startX) / width) * 100);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }

  const beach = (
      <div
        ref={course}
        inert={gettingAway}
        className={`absolute inset-0 isolate overflow-hidden bg-dusk-100 ${gettingAway ? "invisible" : ""}`}
      >
        <div aria-hidden="true" className="welcome-coast pointer-events-none absolute inset-0">
          <span className="welcome-cloud left-[12%] top-[30%]" />
          <span className="welcome-cloud right-[13%] top-[25%] scale-75" />
          <span className="welcome-water absolute inset-x-0 bottom-0 top-[47%]" />
          <span className="welcome-shore absolute inset-x-0 bottom-0 h-full" />
        </div>

        <div className="absolute inset-x-5 top-[8%] text-center sm:top-[9%]">
          <h1 id="welcome-title" tabIndex={-1} className="sr-only">PJ and JM’s wedding welcome</h1>
          <p className="font-serif text-3xl font-semibold leading-tight text-dusk-950 sm:text-5xl" aria-live="polite">
            {arrived ? "You made it! Welcome to our wedding." : <>Bring Jedah home to PJ <span aria-hidden="true" className="inline-block text-rose-700">♡</span></>}
          </p>
          <p id="surf-keys" className="sr-only">Use the left and right arrow keys to guide Jedah toward PJ.</p>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-white">
          {[
            { left: "16%", top: "26%", size: 1 },
            { left: "46%", top: "36%", size: 1 },
            { left: "75%", top: "24%", size: 1 },
            { left: "13%", top: "19%", size: 4.5 },
            { left: "32%", top: "43%", size: 3.9 },
            { left: "59%", top: "23%", size: 1.7 },
          ].map(({ left, top, size }, index) => (
            <span
              key={left}
              className="welcome-bird absolute block h-4 w-7 drop-shadow-[0_1px_1px_rgba(38,56,74,0.55)]"
              style={{ left, top, scale: size, animationDelay: `${index * -0.9}s` }}
            >
              <span className="absolute left-0 top-1 h-2 w-4 rotate-[22deg] rounded-t-full border-t-2 border-current" />
              <span className="absolute right-0 top-1 h-2 w-4 -rotate-[22deg] rounded-t-full border-t-2 border-current" />
            </span>
          ))}
        </div>

        <svg aria-hidden="true" viewBox="0 0 150 140" className="pointer-events-none absolute right-[1%] top-[56%] w-[13vw] max-w-48 sm:top-[28%]">
          <path d="M58 127Q59 80 46 43L53 40Q71 82 68 127ZM107 134Q113 91 106 69L113 67Q123 99 115 134Z" fill="#a47b53" />
          <path d="M49 44Q24 33 7 51Q14 22 47 36Q25 15 23 9Q47 11 51 33Q58 9 84 13Q65 24 56 37Q85 28 94 52Q74 41 55 45Q73 52 71 75Q57 51 49 44Z" fill="#537e67" />
          <path d="M109 72Q89 63 80 77Q85 54 106 65Q94 47 94 41Q110 46 112 64Q119 45 139 49Q125 58 117 67Q139 60 148 76Q130 70 115 73Q127 80 125 93Q116 80 109 72Z" fill="#70937a" />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 181 79"
          className="welcome-sand-note pointer-events-none absolute bottom-[4%] right-[5%] w-[36vw] sm:bottom-[3%] sm:right-[10%] sm:w-52"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <defs>
            <path
              id="welcome-sand-initials"
              d="M17 55 Q21 42 25 29 L32 12 M31 14 C44 8 59 13 57 23 C55 32 41 35 24 33
                 M90 62 C79 54 68 43 69 33 C70 23 83 21 91 33 C101 23 115 27 114 37 C113 47 101 56 90 62 Z
                 M138 24 Q151 25 166 23 M157 25 Q154 37 150 53 C145 69 128 71 123 58"
            />
            <filter id="welcome-sand-grain" x="-15%" y="-25%" width="130%" height="150%">
              <feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="2" seed="7" result="grain" />
              <feDisplacementMap in="SourceGraphic" in2="grain" scale="3.6" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <g filter="url(#welcome-sand-grain)">
            <use href="#welcome-sand-initials" stroke="#ad8256" strokeWidth="8" opacity=".33" />
            <use href="#welcome-sand-initials" transform="translate(0 2)" stroke="#f9dfac" strokeWidth="5" opacity=".85" />
            <use href="#welcome-sand-initials" stroke="#755334" strokeWidth="3" opacity=".88" />
            <use href="#welcome-sand-initials" transform="translate(1 -2)" stroke="#6d4c31" strokeWidth="2" strokeDasharray=".3 4.5 1.2 6" opacity=".7" />
          </g>
        </svg>

        <div style={{ left: `${pjPosition}%` }} className="pointer-events-none absolute bottom-[19%] w-[min(34vw,32dvh,19rem)] sm:w-[min(24vw,32dvh,19rem)] sm:min-w-20 sm:max-w-[28vw] -translate-x-1/2 select-none sm:bottom-[17%]">
          <WelcomeSurfer />
        </div>
        <div
          ref={surfer}
          role="slider"
          tabIndex={0}
          aria-label="Jedah on her surfboard"
          aria-describedby="surf-keys"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-valuetext={arrived ? "Reached PJ" : `${progress} percent to PJ`}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={(event) => {
            // Touch screens only count the lift of a finger as a gesture that may unlock sound.
            unlockSiteMusic();
            moveDrag(event);
            endDrag(event);
          }}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onKeyDown={(event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            event.preventDefault();
            unlockSiteMusic();
            moveTowardPj(visiblePosition + (event.key === "ArrowRight" ? 8 : -8));
          }}
          style={{ left: `${visiblePosition}%` }}
          className="group absolute bottom-[19%] w-[min(34vw,32dvh,19rem)] sm:w-[min(24vw,32dvh,19rem)] sm:min-w-20 sm:max-w-[28vw] -translate-x-1/2 touch-none select-none rounded-xl focus-visible:outline-none focus-visible:brightness-125 sm:bottom-[17%] [cursor:grab] active:cursor-grabbing"
        >
          <WelcomeSurfer surfing />
        </div>
      </div>
  );

  return (
    <>
      {loading && (
        <div id="welcome-loading" role="status" className="fixed inset-0 z-[100] grid touch-none place-items-center bg-cream px-4 text-center text-sm text-dusk-900">
          Opening the welcome scene…
        </div>
      )}
      <noscript><style>{`#welcome-loading { display: none }`}</style></noscript>
      <dialog
        ref={dialog}
        aria-labelledby="welcome-title"
        onCancel={(event) => event.preventDefault()}
        data-getaway={gettingAway || undefined}
        className="welcome-dialog w-full max-w-none bg-transparent p-0 text-dusk-950 backdrop:bg-cream open:fixed open:inset-0 open:m-0 open:grid open:h-dvh open:max-h-none open:place-items-center"
      >
        {beach}
        {gettingAway && <WelcomeGetaway onFinish={closeWelcome} />}
      </dialog>
    </>
  );
}
