// macOS-style app icons (hand-drawn SVG, 100x100 viewBox).
// Squircle icons sit inside an 8px margin like real macOS icons.
const sq = (fill, extra = "") => `<rect x="8" y="8" width="84" height="84" rx="19" fill="${fill}"/>${extra}`;
const svg = (defs, body) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${body}</svg>`;
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

const ICONS = {
  finder: svg(lg("fiA", "#7dd3ff", "#1e88f0") + lg("fiB", "#f4faff", "#c8e4fb") + `<clipPath id="fiC"><rect x="8" y="8" width="84" height="84" rx="19"/></clipPath>`,
    `<g clip-path="url(#fiC)"><rect x="8" y="8" width="84" height="84" fill="url(#fiA)"/>
     <path d="M52 8 C46 30 44 44 47 56 L40 56 C40 70 46 82 50 92 L92 92 L92 8Z" fill="url(#fiB)"/></g>
     <rect x="30" y="32" width="5" height="14" rx="2.5" fill="#12305c"/><rect x="65" y="32" width="5" height="14" rx="2.5" fill="#12305c"/>
     <path d="M27 64 Q50 80 73 64" stroke="#12305c" stroke-width="4" fill="none" stroke-linecap="round"/>`),

  about: svg(lg("abA", "#f8f3ea", "#e3d9c6") + `<clipPath id="abC"><circle cx="50" cy="47" r="27"/></clipPath>`,
    sq("url(#abA)") + `<rect x="8" y="76" width="84" height="16" rx="0" fill="#cdbfa6" opacity=".35"/>
     <circle cx="50" cy="47" r="29" fill="#fff"/><image href="assets/avatar.jpg" x="23" y="20" width="54" height="54" clip-path="url(#abC)" preserveAspectRatio="xMidYMid slice"/>
     <rect x="30" y="81" width="40" height="4" rx="2" fill="#a8977a"/>`),

  projects: svg(lg("prA", "#6cc0ff", "#3a9cf2") + lg("prB", "#9bd6ff", "#5db4f8"),
    `<path d="M10 28 Q10 22 16 22 L38 22 Q42 22 44 26 L46 30 L84 30 Q90 30 90 36 L90 78 Q90 84 84 84 L16 84 Q10 84 10 78Z" fill="url(#prA)"/>
     <path d="M10 40 Q10 35 15 35 L85 35 Q90 35 90 40 L90 78 Q90 84 84 84 L16 84 Q10 84 10 78Z" fill="url(#prB)"/>
     <path d="M10 40 Q10 35 15 35 L85 35 Q90 35 90 40" stroke="#c8e9ff" stroke-width="1.5" fill="none"/>`),

  resume: svg(lg("reA", "#ffffff", "#e9edf2"),
    `<path d="M22 10 L64 10 L82 28 L82 88 Q82 92 78 92 L22 92 Q18 92 18 88 L18 14 Q18 10 22 10Z" fill="url(#reA)" stroke="#c9ced6"/>
     <path d="M64 10 L64 24 Q64 28 68 28 L82 28Z" fill="#d6dbe2"/>
     <rect x="27" y="38" width="38" height="3" rx="1.5" fill="#b9c0ca"/><rect x="27" y="46" width="46" height="3" rx="1.5" fill="#b9c0ca"/><rect x="27" y="54" width="42" height="3" rx="1.5" fill="#b9c0ca"/>
     <rect x="24" y="66" width="36" height="16" rx="4" fill="#e5413a"/><text x="42" y="78" font-family="Inter,Arial" font-size="11" font-weight="800" fill="#fff" text-anchor="middle">PDF</text>`),

  safari: svg(lg("saA", "#ffffff", "#e6e9ee") + `<radialGradient id="saB" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#5ed3ff"/><stop offset="1" stop-color="#1a6fe8"/></radialGradient>`,
    sq("url(#saA)") + `<circle cx="50" cy="50" r="34" fill="url(#saB)"/>
     <g stroke="#fff" stroke-width="1.4" opacity=".85">${Array.from({ length: 36 }, (_, i) => { const a = (i * 10 * Math.PI) / 180, r1 = i % 9 === 0 ? 24 : 28; return `<line x1="${50 + Math.cos(a) * r1}" y1="${50 + Math.sin(a) * r1}" x2="${50 + Math.cos(a) * 31}" y2="${50 + Math.sin(a) * 31}"/>`; }).join("")}</g>
     <path d="M50 50 L70 30 L54 54Z" fill="#ff3b30"/><path d="M50 50 L30 70 L46 46Z" fill="#fff"/><circle cx="50" cy="50" r="2.5" fill="#fff"/>`),

  mail: svg(lg("maA", "#6ed0ff", "#1477f0"),
    sq("url(#maA)") + `<rect x="22" y="31" width="56" height="38" rx="5" fill="#fff"/>
     <path d="M23 33 L50 54 L77 33" stroke="#9cc8f5" stroke-width="3" fill="none" stroke-linejoin="round"/>`),

  notes: svg(lg("noA", "#ffe26a", "#ffc928"),
    sq("#fffefa") + `<path d="M8 27 L8 27 Q8 8 27 8 L73 8 Q92 8 92 27 L92 30 L8 30Z" fill="url(#noA)"/>
     ${[44, 56, 68, 80].map((y) => `<line x1="20" y1="${y}" x2="80" y2="${y}" stroke="#d9d6cc" stroke-width="1.5"/>`).join("")}
     <g fill="#c7a300" opacity=".6">${[20, 30, 40, 50, 60, 70, 80].map((x) => `<circle cx="${x}" cy="19" r="1.4"/>`).join("")}</g>`),

  terminal: svg(lg("teA", "#4a4a4f", "#1b1b1e"),
    sq("#d8d8dc") + `<rect x="12" y="12" width="76" height="76" rx="15" fill="url(#teA)"/>
     <path d="M25 37 L37 46 L25 55" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
     <rect x="41" y="54" width="18" height="5" rx="2" fill="#fff"/>`),

  photos: svg("",
    sq("#ffffff") + `<g transform="translate(50 50)" style="mix-blend-mode:multiply">${["#ff9f0a", "#ffd60a", "#a4dd3c", "#34c759", "#30b0c7", "#5e5ce6", "#bf5af2", "#ff375f"].map((c, i) => `<ellipse cx="0" cy="-15" rx="10" ry="17" fill="${c}" opacity=".82" transform="rotate(${i * 45})"/>`).join("")}</g>`),

  music: svg(lg("muA", "#ff7a8a", "#fa2d48"),
    sq("url(#muA)") + `<path d="M42 30 L70 24 L70 62" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/><line x1="42" y1="30" x2="42" y2="68" stroke="#fff" stroke-width="5"/>
     <ellipse cx="35" cy="68" rx="9" ry="7" fill="#fff"/><ellipse cx="63" cy="62" rx="9" ry="7" fill="#fff"/>`),

  weather: svg(lg("weA", "#4fb2ff", "#1b62d6"),
    sq("url(#weA)") + `<circle cx="40" cy="40" r="13" fill="#ffd60a"/>
     <path d="M34 72 Q24 72 24 63 Q24 54 34 54 Q37 44 49 44 Q61 44 64 54 Q76 54 76 63 Q76 72 66 72Z" fill="#fff"/>`),

  calculator: svg("",
    sq("#2b2b2e") + `${[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => `<circle cx="${26 + c * 16}" cy="${30 + r * 15}" r="6" fill="${c === 3 ? "#ff9f0a" : r === 0 ? "#a5a5a5" : "#5a5a5e"}"/>`).join("")).join("")}`),

  snake: svg(lg("snA", "#24452f", "#0e1a12") + lg("snB", "#5df0a0", "#1fae5c"),
    sq("url(#snA)") + `<g stroke="#ffffff" stroke-opacity=".05">${[24, 40, 56, 72].map((p) => `<line x1="${p}" y1="8" x2="${p}" y2="92"/><line x1="8" y1="${p}" x2="92" y2="${p}"/>`).join("")}</g>
     <path d="M19 84 Q21 76 27 72" stroke="url(#snB)" stroke-width="6" fill="none" stroke-linecap="round"/>
     <path d="M27 72 Q33 64 46 64 L60 64 Q76 64 76 50 Q76 36 60 36 L48 36" stroke="url(#snB)" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M30 69 Q35 64 46 64 L60 64 Q76 64 76 50 Q76 36 60 36 L50 36" stroke="#14803f" stroke-width="5" stroke-dasharray="2.5 6" fill="none" stroke-linecap="round"/>
     <path d="M27 36 L20 36 M20 36 L16 32 M20 36 L16 40" stroke="#ff3b30" stroke-width="1.8" fill="none" stroke-linecap="round"/>
     <ellipse cx="38" cy="36" rx="12" ry="9.5" fill="#5df0a0"/>
     <circle cx="36" cy="31" r="3.2" fill="#fff"/><circle cx="36" cy="41" r="3.2" fill="#fff"/>
     <circle cx="34.8" cy="31" r="1.6" fill="#0b2614"/><circle cx="34.8" cy="41" r="1.6" fill="#0b2614"/>
     <circle cx="72" cy="78" r="6" fill="#ffd9a0"/><path d="M67 77 Q72 71 77 77" stroke="#e0a85c" stroke-width="1.4" fill="none"/>`),

  kite: svg(lg("kiA", "#7fd3ff", "#ffb36b"),
    sq("url(#kiA)") + `<path d="M66 70 Q58 80 46 78 Q36 76 30 86" stroke="#fff" stroke-width="1.5" fill="none" opacity=".85"/>
     <g transform="rotate(-12 54 44)"><path d="M54 18 L74 44 L54 70 L34 44Z" fill="#dc143c"/><path d="M54 18 L74 44 L54 44Z M54 70 L34 44 L54 44Z" fill="#003893"/>
     <line x1="54" y1="18" x2="54" y2="70" stroke="#fff" stroke-width="1.2" opacity=".7"/><line x1="34" y1="44" x2="74" y2="44" stroke="#fff" stroke-width="1.2" opacity=".7"/></g>
     <path d="M57 70 L52 76 L58 80 L53 86" stroke="#dc143c" stroke-width="2.5" fill="none" stroke-linecap="round"/>`),

  settings: svg(lg("seA", "#a7abb3", "#61656d") + lg("seB", "#e9ebee", "#b3b7be"),
    sq("url(#seA)") + `<g transform="translate(50 50)"><g fill="url(#seB)">${Array.from({ length: 12 }, (_, i) => `<rect x="-4" y="-34" width="8" height="12" rx="2" transform="rotate(${i * 30})"/>`).join("")}</g>
     <circle r="25" fill="url(#seB)"/><circle r="16" fill="#6d7179"/><circle r="9" fill="url(#seB)"/></g>`),

  trash: svg(lg("trA", "rgba(255,255,255,.85)", "rgba(210,215,222,.75)", 1, 0),
    `<ellipse cx="50" cy="18" rx="30" ry="6" fill="#d9dde3" stroke="#aab0b8"/>
     <path d="M20 18 L26 86 Q27 92 34 92 L66 92 Q73 92 74 86 L80 18Z" fill="url(#trA)" stroke="#aab0b8"/>
     ${[32, 42, 50, 58, 68].map((x) => `<line x1="${x}" y1="26" x2="${50 + (x - 50) * 0.85}" y2="86" stroke="#b9bfc7" stroke-width="2"/>`).join("")}`),
};
