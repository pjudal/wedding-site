import jedahHead from "@/assets/welcome-jedah-cutout.png";
import pjHead from "@/assets/welcome-pj-cutout.png";

export function WelcomeGetaway({ onFinish }: { onFinish: () => void }) {
  return (
    <div
      aria-hidden="true"
      className="welcome-scroll-reveal pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[#a3d0cc]"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onFinish();
      }}
    >
      <span className="welcome-cloud left-[12%] top-[23%]" />
      <span className="welcome-cloud right-[13%] top-[18%] scale-75" />
      <div className="welcome-water absolute inset-x-0 bottom-0 top-[37%]" />
      <div className="absolute inset-x-0 bottom-0 top-[44%] bg-[#ead7af]" />
      <div className="absolute inset-x-0 top-1/2 h-[clamp(3.5rem,13dvh,8rem)] -translate-y-1/2 border-y-4 border-[#f6f1df] bg-[#637880]">
        <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-[#f7e6a3]" />
      </div>
      <div className="welcome-scroll-roll absolute bottom-0 top-1/2" />
      <svg
        viewBox="0 0 280 150"
        className="welcome-convertible absolute top-1/2 w-[clamp(10rem,32vw,22rem)]"
      >
        <ellipse cx="140" cy="132" rx="124" ry="9" fill="#26384a" opacity=".22" />
        <path d="M69 99V65Q69 58 77 58H89L96 99M134 99V65Q134 58 142 58H154L164 99" fill="#324958" />
        <image href={jedahHead.src} width={jedahHead.width} height={jedahHead.height} transform="translate(50 -2) scale(.14)" />
        <image href={pjHead.src} x="126" y="16" width="50" height="67.5" />
        <path d="M82 94V79Q100 67 114 80L123 94Z" fill="#f7e6a3" />
        <path d="M141 93V79Q155 69 171 81L188 88L185 95Z" fill="#24242b" />
        <path d="M177 84L188 66L197 68L189 86" fill="#a3d0cc" stroke="#f6f1df" strokeWidth="4" strokeLinejoin="round" />
        <path d="M18 110Q20 96 38 91L56 86H174L197 81Q218 82 243 92L261 99Q269 104 269 117L264 125H22Z" fill="#fffdf8" />
        <path d="M19 112H269L264 125H22Z" fill="#d7dfe0" />
        <path d="M24 106H262M123 94H138" fill="none" stroke="#a3b4bc" strokeWidth="3" strokeLinecap="round" />
        <path d="M20 103H34M253 96L263 101" fill="none" stroke="#f7e6a3" strokeWidth="6" strokeLinecap="round" />
        <g fill="none" stroke="#455c63" strokeWidth="2.5">
          <ellipse cx="25" cy="118" rx="6" ry="3.5" transform="rotate(-27 25 118)" />
          <ellipse cx="19" cy="122" rx="5" ry="3" transform="rotate(-37 19 122)" />
          <ellipse cx="18" cy="128" rx="3.5" ry="5" />
          <ellipse cx="19" cy="135" rx="3.5" ry="5" />
        </g>
        {[68, 219].map((x) => (
          <g key={x} transform={`translate(${x} 122)`}>
            <g className="welcome-convertible-wheel">
              <circle r="18" fill="#26384a" />
              <circle r="9" fill="#f6f1df" />
              <path d="M-7 0H7M0-7V7" stroke="#7190ac" strokeWidth="2" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
