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
          ? "M76 93L60 99L45 88Q37 86 40 95L57 111L73 107M113 94L130 101L148 87Q156 84 156 92L133 114L113 107"
          : "M76 94L62 101L60 128Q63 135 70 129L76 112M113 96L129 91L133 73Q140 68 143 75L141 101L118 112"}
          fill="#d49972" />
        <path d={surfing ? "M88 62H100L102 89Q95 94 87 89Z" : "M89 70H100L102 89Q95 94 87 89Z"} fill="#bd805e" />
        {surfing ? (
          <>
            <path d="M83 84Q94 91 105 84L121 96L112 112L112 125Q121 137 129 154Q98 167 62 154Q71 136 75 124L74 112L66 103L74 93Z" fill="#f7e6a3" />
            <path d="M94 127Q97 142 103 155M83 129Q82 141 76 151" fill="none" stroke="#d6aa59" strokeWidth="1.5" />
          </>
        ) : (
          <path d="M83 85Q95 91 104 85L120 96L113 113L114 131Q95 139 73 130L75 112L66 103L74 93Z" fill="#24242b" />
        )}
      </g>
      <g className={surfing ? "welcome-head welcome-head-surfing" : "welcome-head"} style={{ transformOrigin: "93px 85px" }}>
        {surfing ? (
          <svg x="54" y="-23" width="132" height="176" viewBox="124 11 332 443">
            <image href={jedahHead.src} width={jedahHead.width} height={jedahHead.height} />
          </svg>
        ) : (
          <image href={pjHead.src} x="55.1" y="-16.8" width="79.8" height="107.8" />
        )}
      </g>
    </svg>
  );
}
