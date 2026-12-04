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
      <div className="absolute inset-x-0 bottom-0 top-[56%] bg-[#ead7af]" />
      <div className="absolute inset-x-0 top-[60%] h-[clamp(3.5rem,13dvh,8rem)] -translate-y-1/2 border-y-4 border-[#f6f1df] bg-[#637880]">
        <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-[#f7e6a3]" />
      </div>
      <svg className="absolute inset-x-0 top-[12%] h-[24%] w-full" viewBox="0 0 1000 170" preserveAspectRatio="xMidYMid slice">
        <path d="M175 64q13-8 25 3q11-13 25-8M392 87q9-6 17 2q8-9 18-6M615 42q15-8 28 4q12-15 29-10M758 78q9-6 17 2q8-9 18-6" fill="none" stroke="#f6f1df" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg className="absolute bottom-[calc(40%+clamp(1.75rem,6.5dvh,4rem))] right-[13%] w-[clamp(3rem,9vw,7rem)]" viewBox="0 0 100 144">
        <path d="M0 144l13-12 19 1 10-10 26 5 17-3 15 19Z" fill="#89928b" />
        <path d="M34 132l8-91h23l8 91Z" fill="#f6f1df" />
        <path d="M39 69h29l2 20H37ZM34 116h38l1 16H33Z" fill="#bd6e5b" />
        <path d="M39 27h30v17H39Z" fill="#f7e6a3" />
        <path d="M34 28 54 12l20 16ZM35 44h38v5H35Z" fill="#a85d50" />
        <path d="M53 31v10m0 59v6" stroke="#324958" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg className="absolute bottom-[6%] left-[7%] w-[clamp(4rem,12vw,9rem)]" viewBox="0 0 125 105">
        <path d="M39 97q8-33 1-60m48 61q-6-22 0-49" fill="none" stroke="#a47b53" strokeWidth="7" strokeLinecap="round" />
        <path d="M41 39Q21 29 7 45q2-22 29-13Q17 15 22 8q15 5 21 22Q51 9 71 12L51 33q22-8 29 10-18-7-33-3l9 18q-12-5-15-19Z" fill="#537e67" />
        <path d="M88 52q-13-11-25-3 3-13 21-5L76 30q11 1 16 13 6-14 21-11L99 45q17-4 23 7-13-3-26 0l6 12q-11-5-14-12Z" fill="#70937a" />
      </svg>
      <svg className="absolute bottom-[12%] right-[9%] w-[clamp(3rem,10vw,7rem)]" viewBox="0 0 110 52">
        <path d="m3 46 11-10 14-1 9 11Zm27-2 13-22 24-6 17 12 7 16Zm53 5 9-11 13 1 5 10Z" fill="#92938b" />
        <path d="m43 22 24-6 17 12-23-3-16 8Z" fill="#b1aea0" />
      </svg>
      <svg className="absolute bottom-[12%] left-1/2 w-[49%] -translate-x-1/2" viewBox="0 0 600 90">
        <text
          x="300"
          y="65"
          textAnchor="middle"
          textLength="570"
          lengthAdjust="spacingAndGlyphs"
          className="fill-[#775437] font-serif text-[68px] font-semibold"
        >
          We’re getting married!
        </text>
      </svg>
      <div className="welcome-scroll-roll absolute bottom-0 top-[60%]" />
      <svg
        viewBox="0 0 280 150"
        className="welcome-convertible absolute top-[60%] w-[clamp(10rem,32vw,22rem)]"
      >
        <ellipse cx="140" cy="132" rx="124" ry="9" fill="#26384a" opacity=".22" />
        <path d="M69 99V65Q69 58 77 58H89L96 99M134 99V65Q134 58 142 58H154L164 99" fill="#324958" />
        <path d="M94 73H106L110 85H92Z" fill="#bd805e" />
        <path d="M82 94V79Q100 67 114 80L123 94Z" fill="#efa9c0" />
        <path d="M141 93V79Q155 69 171 81L188 88L185 95Z" fill="#24242b" />
        <path d="M177 84L188 66L197 68L189 86" fill="#a3d0cc" stroke="#f6f1df" strokeWidth="4" strokeLinejoin="round" />
        <path d="M18 110Q20 96 38 91L56 86H174L197 81Q218 82 243 92L261 99Q269 104 269 117L264 125H22Z" fill="#fffdf8" />
        <path d="M19 112H269L264 125H22Z" fill="#d7dfe0" />
        <path d="M24 106H262M123 94H138" fill="none" stroke="#a3b4bc" strokeWidth="3" strokeLinecap="round" />
        <path d="M20 103H34M253 96L263 101" fill="none" stroke="#f7e6a3" strokeWidth="6" strokeLinecap="round" />
        <image href={jedahHead.src} x="67" y="24" width="68" height="106" />
        <image href={pjHead.src} x="128" y="14" width="50" height="67.5" />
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
