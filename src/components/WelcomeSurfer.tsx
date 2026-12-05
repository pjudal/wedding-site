import jedahHead from "@/assets/welcome-jedah-cutout.png";
import pjHead from "@/assets/welcome-pj-cutout.png";

export function WelcomeSurfer({ surfing = false }: { surfing?: boolean }) {
  return (
    <svg viewBox="0 0 180 200" className="pointer-events-none block w-full overflow-visible" aria-hidden="true">
      <g stroke="#26384a" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round">
        {surfing && (
          <>
            <path d="M9 180Q44 169 114 170Q155 169 174 155Q167 181 119 186Q46 197 9 180Z" fill="#f7e6a3" />
            <path d="M23 182Q117 188 164 166" fill="none" stroke="#7190ac" strokeWidth="2" />
          </>
        )}
        <path d={surfing
          ? "M76 139L65 163L52 172Q55 179 67 174L84 162L95 145M100 144L115 161L125 170Q137 172 140 165L128 159L117 135"
          : "M77 146L76 174L65 181Q64 187 81 185L87 179L90 150M99 147L103 178L107 185Q125 188 125 181L114 174L113 145"}
          fill="#d49972" />
        {!surfing && (
          <path d="M73 126H114L118 174L100 174L94 145L90 174H73Z" fill="#fffdfa" />
        )}
        <path d={surfing
          ? "M76 94L58 109L41 119Q35 122 39 128Q42 131 47 127L65 118L80 105M113 94L130 101L148 87Q156 84 156 92L133 114L113 107"
          : "M76 94L62 101L60 128Q63 135 70 129L76 112"}
          fill="#d49972" />
        {!surfing && (
          <g className="welcome-bouquet-wave" style={{ transformOrigin: "116px 103px" }}>
            <path d="M113 96L129 91L133 73Q140 68 143 75L141 101L118 112" fill="#d49972" />
            <path d="M137 78 134 52M137 78 149 45M137 78 161 57" stroke="#537e67" strokeWidth="2.5" />
            <path d="M142 65q-13-2-14-10 10-1 14 10Zm3 0q3-12 13-12-1 9-13 12Z" fill="#70937a" />
            <path d="M127 59q14 7 31 3l-19 21Z" fill="#7190ac" />
            <path d="M131 65q12 6 22 2" fill="none" stroke="#fff5e2" strokeWidth="2" />
            <path d="M137 76q5-4 7 1l-2 6q-5 2-7-2Z" fill="#d49972" />
            <path d="M134 57c-11-4-8-14-2-11 3-6 11 1 5 8Z" fill="#efa9c0" />
            <path d="M148 52c-10-6-6-15 0-13 6-4 12 4 5 10Z" fill="#f6f1df" />
            <path d="M160 61c-9-4-7-13-1-11 4-5 11 2 6 7Z" fill="#dfa0b3" />
          </g>
        )}
        <path d={surfing ? "M86 70H99L103 89Q95 94 85 89Z" : "M89 70H100L102 89Q95 94 87 89Z"} fill="#bd805e" />
        {surfing ? (
          <>
            <path d="M83 84Q94 91 105 84L121 96L112 112L112 125Q121 137 129 154Q98 167 62 154Q71 136 75 124L74 112L66 103L74 93Z" fill="#efa9c0" />
            <path d="M94 127Q97 142 103 155M83 129Q82 141 76 151" fill="none" stroke="#bd6587" strokeWidth="1.5" />
          </>
        ) : (
          <path d="M83 85Q95 91 104 85L120 96L113 113L114 131Q95 139 73 130L75 112L66 103L74 93Z" fill="#24242b" />
        )}
      </g>
      <g className={surfing ? "welcome-head welcome-head-surfing" : "welcome-head"} style={{ transformOrigin: "93px 85px" }}>
        {surfing ? (
          <image href={jedahHead.src} x="38" y="-11" width="116" height="180.5" />
        ) : (
          <image href={pjHead.src} x="55.1" y="-16.8" width="79.8" height="107.8" />
        )}
      </g>
    </svg>
  );
}
