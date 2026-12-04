export function WelcomeSurfer({ surfing = false }: { surfing?: boolean }) {
  return (
    <svg viewBox="0 0 180 200" className="pointer-events-none block w-full" aria-hidden="true">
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
        <path d="M74 125L114 125L120 148L102 155L94 140L87 155L70 149Z" fill={surfing ? "#58758f" : "#f7e6a3"} />
        <path d={surfing
          ? "M76 93L60 99L45 88Q37 86 40 95L57 111L73 107M113 94L130 101L148 87Q156 84 156 92L133 114L113 107"
          : "M76 94L62 101L60 128Q63 135 70 129L76 112M113 96L129 91L133 73Q140 68 143 75L141 101L118 112"}
          fill="#d49972" />
        <path d="M83 85Q95 91 104 85L120 96L113 113L114 131Q95 139 73 130L75 112L66 103L74 93Z"
          fill={surfing ? "#f7e6a3" : "#7190ac"} />
        <path d="M84 121Q94 125 103 121" fill="none" opacity=".45" />
      </g>
      <g className={surfing ? "welcome-head welcome-head-surfing" : "welcome-head"} style={{ transformOrigin: "94px 88px" }}>
        {surfing ? (
          <>
            <path fill="#362e3a" d="M61 85Q55 61 65 39Q76 19 99 23Q122 24 128 50L133 91Q118 100 104 83Z" />
            <path fill="#d49972" d="M80 64Q91 54 103 40Q109 52 119 56L119 66Q116 80 104 83L104 91Q94 96 85 89L86 80Q79 74 80 64Z" />
            <circle cx="110" cy="78" r="2.5" fill="#fff4d0" />
          </>
        ) : (
          <>
            <path fill="#d49972" d="M73 50Q86 32 111 39L121 53L116 72Q112 83 104 85L104 92Q95 96 87 91L87 81Q75 79 72 65Z" />
            <path fill="#362e3a" d="M70 60Q63 48 73 37Q81 26 101 30Q124 30 123 53L114 60L112 49Q98 50 86 43Q81 56 70 60Z" />
          </>
        )}
      </g>
    </svg>
  );
}
