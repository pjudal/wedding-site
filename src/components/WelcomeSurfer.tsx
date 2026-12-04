export function WelcomeSurfer({ surfing = false }: { surfing?: boolean }) {
  return (
    <svg viewBox="0 0 180 200" className="pointer-events-none block w-full" aria-hidden="true">
      <g stroke="#26384a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {surfing && (
          <>
            <path d="M9 180Q44 169 114 170Q155 169 174 155Q167 181 119 186Q46 197 9 180Z" fill="#f7e6a3" />
            <path d="M23 182Q117 188 164 166" fill="none" stroke="#7190ac" />
          </>
        )}
        <path d={surfing
          ? "M76 139L65 163L52 172Q55 179 67 174L84 162L95 145M100 144L115 161L125 170Q137 172 140 165L128 159L117 135"
          : "M77 146L76 174L65 181Q64 187 81 185L87 179L90 150M99 147L103 178L107 185Q125 188 125 181L114 174L113 145"}
          fill="#d49972" />
        <path d="M74 125L114 125L120 148L102 155L94 140L87 155L70 149Z" fill={surfing ? "#58758f" : "#f7e6a3"} />
        <path d={surfing
          ? "M76 93L60 99L45 88Q37 86 40 95L57 111L73 107M113 94L130 101L148 87Q156 84 156 92L133 114L113 107"
          : "M76 94L62 101L60 128Q63 135 70 129L76 112M113 96L129 91L133 73Q140 68 143 75L141 101L118 112"}
          fill="#d49972" />
        <path d="M83 85Q95 91 104 85L120 96L113 113L114 131Q95 139 73 130L75 112L66 103L74 93Z"
          fill={surfing ? "#f7e6a3" : "#7190ac"} />
        <path d="M84 121Q94 125 103 121" fill="none" opacity=".45" />
      </g>
      <g className={surfing ? "welcome-head welcome-head-surfing" : "welcome-head"}>
        {surfing ? (
          <svg x="42" y="4" width="104" height="90" viewBox="94 0 366 312">
            <image href="/images/welcome-jedah-face.png" width="600" height="315" />
          </svg>
        ) : (
          <svg x="55" y="4" width="80" height="88" viewBox="183 0 310 310">
            <image href="/images/welcome-pj-face.png" width="600" height="315" />
          </svg>
        )}
      </g>
    </svg>
  );
}
