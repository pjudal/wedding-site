import Image, { type StaticImageData } from "next/image";

export function SectionPageHeader({ title, image, imageAlt, sections, intro, titlePosition = "center", wideCrop = false, compactMobile = false }: {
  title: string;
  image: StaticImageData;
  imageAlt: string;
  sections?: ReadonlyArray<{ id: string; label: string; icon: string }>;
  intro?: string;
  titlePosition?: "center" | "upper";
  wideCrop?: boolean;
  compactMobile?: boolean;
}) {
  return (
    <header className={`text-center ${compactMobile ? "" : wideCrop ? "-mt-16 lg:mt-0" : "-mt-16"}`}>
      <div className="relative isolate grid overflow-hidden bg-dusk-950">
        <Image
          src={image}
          alt={imageAlt}
          preload
          sizes={compactMobile
            ? "(min-width: 1024px) 100vw, 203vw"
            : wideCrop ? "(min-width: 1024px) 100vw, max(100vw, 223.26svh, 1340px)" : "100vw"}
          className={`col-start-1 row-start-1 block h-[100svh] min-h-[600px] w-full self-center ${wideCrop
            ? "object-cover object-center lg:h-[calc(100svh-4rem)] lg:min-h-0"
            : "object-cover object-[56%_38%]"} ${compactMobile ? "max-lg:h-[min(50svh,91vw)] max-lg:min-h-0 max-lg:object-[54%_center]" : ""}`}
        />
        <div className={`relative col-start-1 row-start-1 flex min-w-0 flex-col self-start px-2 text-white sm:px-8 ${titlePosition === "upper"
          ? "min-h-full justify-start bg-linear-to-b from-dusk-950/70 via-dusk-950/15 to-transparent pb-4 pt-[clamp(6rem,16svh,10rem)]"
          : "h-full max-h-[calc(100svh-4rem)] justify-center bg-[radial-gradient(ellipse_at_center,rgb(29_43_57_/_85%),transparent_76%)] py-4"}`}>
          <h1 className="font-serif text-4xl font-semibold leading-none [text-shadow:0_2px_12px_rgb(0_0_0_/_70%)] sm:text-6xl lg:text-8xl">{title}</h1>
          {sections && sections.length > 0 && <nav aria-label="On this page" className="mx-auto mt-3 grid w-full max-w-2xl grid-cols-4 gap-1 sm:mt-6 sm:gap-4">
            {sections.map(({ id, label, icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="group flex min-w-0 flex-col items-center gap-1 rounded-md px-1 py-1 text-xs font-semibold leading-tight underline-offset-4 transition-colors hover:text-butter-200 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
              >
                <svg aria-hidden="true" viewBox="0 0 48 48" className="size-7 text-butter-200 motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 sm:size-11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={icon} />
                </svg>
                <span>{label}</span>
              </a>
            ))}
          </nav>}
          {intro?.trim() && <p className="mx-auto mt-3 max-w-xl px-3 text-xs leading-snug whitespace-pre-line [text-shadow:0_1px_6px_#000] sm:mt-5 sm:text-base">{intro}</p>}
        </div>
      </div>
    </header>
  );
}
