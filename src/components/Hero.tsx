"use client";

import Image, { getImageProps } from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { site } from "@/content";
import hero from "@/assets/balloons-hero.webp";
import mobileHero from "@/assets/balloons-hero-mobile.webp";
import { Countdown } from "./Countdown";

const ease = [0.22, 1, 0.36, 1] as const;
const heroAlt = `${site.coupleA} and ${site.coupleB} holding 3–2–1 balloons`;
const { props: { srcSet: mobileSrcSet, sizes: mobileSizes } } = getImageProps({
  src: mobileHero,
  alt: heroAlt,
  sizes: "(max-width: 640px) 640px, 100vw",
  quality: 90,
});

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  return (
    <section id="top" tabIndex={-1} ref={ref} className="relative h-[100svh] min-h-[600px] overflow-hidden bg-dusk-100">
      <motion.div style={{ y }} className="absolute inset-0">
        <picture>
          <source media="(width < 768px)" srcSet={mobileSrcSet} sizes={mobileSizes} />
          <Image
            src={hero}
            alt={heroAlt}
            fill
            unoptimized
            loading="eager"
            fetchPriority="high"
            className="object-cover object-center max-md:origin-[54%_55%] max-md:scale-170 max-md:object-[60%_center] max-md:[@media(min-aspect-ratio:1/2)]:origin-[54%_49%] max-md:[@media(min-aspect-ratio:1/2)]:scale-200"
          />
        </picture>
      </motion.div>

      {/* Keeps the text readable on the bright sky; tints the bottom dusty blue */}
      <div className="absolute inset-0 bg-gradient-to-b from-cream/80 via-cream/10 to-dusk-900/50" />

      <motion.div
        style={{ opacity: fade }}
        className="relative z-10 flex h-full flex-col items-center px-4 pt-[4.5rem] text-center xl:pt-[clamp(4.5rem,9svh,5rem)]"
      >
        <div className="-mx-4 self-stretch overflow-hidden text-dusk-900">
          <p className="font-serif text-2xl font-semibold motion-safe:sr-only motion-reduce:py-1 motion-reduce:text-center">
            We’re getting married
          </p>
          <div aria-hidden="true" className="wedding-banner-track flex w-max min-w-[200%] motion-reduce:hidden">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex grow shrink-0 items-center justify-around">
                {Array.from({ length: 20 }, (_, index) => (
                  <div key={index} className="wedding-banner-phrase flex shrink-0 items-center gap-4 whitespace-nowrap px-3 py-2 font-serif text-lg font-semibold sm:text-xl">
                    We’re getting married <span className="text-dusk-700">♥</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <motion.h1
          id="wedding-hero-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.5, ease }}
          className="relative top-[38px] mt-2 font-serif text-[clamp(3.25rem,15vw,4rem)] lg:-top-6 font-medium leading-none text-dusk-950 sm:text-6xl xl:mt-[clamp(0.5rem,calc(25svh_-_10.5rem),5rem)] xl:text-[clamp(3.75rem,10svh,6rem)]"
        >
          {site.coupleA} <span className="font-normal italic text-dusk-500">&amp;</span> {site.coupleB}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.2, ease }}
          className="mt-auto mb-24 sm:mb-28"
        >
          <Countdown />
        </motion.div>
      </motion.div>

      <a
        href="#details"
        aria-label="Scroll to details"
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-cream"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em]">Scroll</span>
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="block h-8 w-px bg-cream/80"
        />
      </a>
    </section>
  );
}
