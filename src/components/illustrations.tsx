// Clay-3D style SVG illustrations from the design canvas (see DESIGN.md).
// Gradient ids are unique per illustration; each one is used once per page.

const sans = "var(--font-bricolage), sans-serif";

export function MatchScene() {
  return (
    <svg role="img" aria-label="A parent at home and a verified tutor, connected by HomeTutorsWorld" viewBox="0 0 480 270" className="h-auto w-full max-w-[520px]">
      <g className="htw-float"><rect x="120" y="14" width="66" height="26" rx="13" fill="#5A3F7E" /><text x="153" y="32" textAnchor="middle" fontSize="13" fontFamily={sans} fill="#EFE4FA">Maths</text></g>
      <g className="htw-float" style={{ animationDelay: "1.2s" }}><rect x="202" y="4" width="76" height="26" rx="13" fill="#5A3F7E" /><text x="240" y="22" textAnchor="middle" fontSize="13" fontFamily={sans} fill="#EFE4FA">Class 11</text></g>
      <g className="htw-float" style={{ animationDelay: "2.4s" }}><rect x="294" y="18" width="72" height="26" rx="13" fill="#5A3F7E" /><text x="330" y="36" textAnchor="middle" fontSize="13" fontFamily={sans} fill="#EFE4FA">Dwarka</text></g>
      <path d="M30 128 L100 72 L170 128 V226 H30 Z" fill="#42205F" stroke="#8F72B5" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="80" cy="152" r="12" fill="#EFE4FA" />
      <path d="M62 226 q0-56 18-56 q18 0 18 56 Z" fill="#D9C8F0" />
      <circle cx="122" cy="170" r="9" fill="#FFB31A" />
      <path d="M109 226 q0-40 13-40 q13 0 13 40 Z" fill="#FFB31A" />
      <text x="100" y="254" textAnchor="middle" fontSize="14" fontFamily={sans} fill="#D9C8F0">Parent and child</text>
      <path className="htw-flow" d="M172 160 C 190 160, 192 148, 208 148" fill="none" stroke="#FFB31A" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
      <path className="htw-flow" d="M272 148 L 306 148" fill="none" stroke="#FFB31A" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
      <circle className="htw-pulse" cx="240" cy="148" r="30" fill="none" stroke="#FFB31A" strokeWidth="2" />
      <circle className="htw-pulse" cx="240" cy="148" r="30" fill="none" stroke="#FFB31A" strokeWidth="2" style={{ animationDelay: "1.2s" }} />
      <circle cx="240" cy="148" r="30" fill="#FFB31A" />
      <circle cx="232" cy="148" r="9" fill="none" stroke="#2B0F47" strokeWidth="3" />
      <circle cx="248" cy="148" r="9" fill="none" stroke="#2B0F47" strokeWidth="3" />
      <text x="240" y="204" textAnchor="middle" fontSize="13" fontWeight="600" fontFamily={sans} fill="#FFB31A">We match</text>
      <circle cx="380" cy="148" r="72" fill="#42205F" />
      <circle cx="380" cy="124" r="16" fill="#EFE4FA" />
      <path d="M354 108 L380 97 L406 108 L380 119 Z" fill="#FFB31A" />
      <path d="M350 212 q0-66 30-66 q30 0 30 66 Z" fill="#D9C8F0" />
      <rect x="365" y="170" width="30" height="22" rx="3" fill="#5B2391" />
      <circle cx="424" cy="94" r="14" fill="#1E7A4C" />
      <path d="M417 94 l5 5 l9 -10" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="380" y="254" textAnchor="middle" fontSize="14" fontFamily={sans} fill="#D9C8F0">Verified tutor</text>
    </svg>
  );
}

export function GradCap() {
  return (
    <svg className="htw-float block h-auto w-full" aria-hidden="true" viewBox="0 0 180 130">
      <defs>
        <linearGradient id="hCapTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5B2E86" /><stop offset="1" stopColor="#1A0B2E" /></linearGradient>
        <linearGradient id="hCapBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#42205F" /><stop offset="1" stopColor="#200F38" /></linearGradient>
      </defs>
      <path d="M44 66 V94 Q90 116 136 94 V66 L90 86 Z" fill="url(#hCapBase)" />
      <path d="M10 50 L90 82 L90 89 L10 57 Z" fill="#140823" />
      <path d="M90 82 L170 50 L170 57 L90 89 Z" fill="#1C0D31" />
      <path d="M10 50 L90 18 L170 50 L90 82 Z" fill="url(#hCapTop)" />
      <path d="M30 50 L90 26 L118 37" fill="none" stroke="#C9A8F0" strokeWidth="2" strokeOpacity=".5" strokeLinecap="round" />
      <path d="M90 50 Q128 54 150 60 V98" fill="none" stroke="#FFB31A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="90" cy="50" r="6" fill="#FFB31A" />
      <rect x="144" y="96" width="12" height="22" rx="4" fill="#FFB31A" />
    </svg>
  );
}

export function BookStack() {
  return (
    <svg className="htw-float block h-auto w-full" style={{ animationDelay: "1.6s" }} aria-hidden="true" viewBox="0 0 180 140">
      <defs>
        <linearGradient id="hBookA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C9A8F0" /><stop offset="1" stopColor="#7E3DB8" /></linearGradient>
        <linearGradient id="hBookB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F7C46C" /><stop offset="1" stopColor="#E0912A" /></linearGradient>
        <linearGradient id="hBookC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7E4BB0" /><stop offset="1" stopColor="#42205F" /></linearGradient>
      </defs>
      <ellipse cx="92" cy="130" rx="70" ry="6" fill="#000000" opacity=".25" />
      <rect x="18" y="98" width="136" height="26" rx="5" fill="url(#hBookA)" />
      <rect x="150" y="101" width="14" height="20" rx="2" fill="#FBF8FE" />
      <path d="M152 106 h10 M152 111 h10 M152 116 h10" stroke="#DCD3EA" strokeWidth="1" />
      <g transform="rotate(-4 90 84)"><rect x="30" y="72" width="124" height="26" rx="5" fill="url(#hBookB)" /><rect x="150" y="75" width="14" height="20" rx="2" fill="#FFF8EC" /><rect x="48" y="80" width="40" height="4" rx="2" fill="#FFFFFF" opacity=".6" /></g>
      <g transform="rotate(3 84 60)"><rect x="24" y="48" width="118" height="24" rx="5" fill="url(#hBookC)" /><rect x="138" y="51" width="13" height="18" rx="2" fill="#EFE4FA" /><rect x="40" y="56" width="30" height="4" rx="2" fill="#C9A8F0" opacity=".7" /></g>
    </svg>
  );
}

export function HomeScene() {
  return (
    <svg role="img" aria-label="A tutor teaching a child at the family table while a parent is home" viewBox="0 0 320 170" className="h-auto w-full rounded-2xl">
      <rect width="320" height="170" fill="#EFE4FA" />
      <rect x="232" y="22" width="56" height="44" rx="4" fill="#FFFFFF" stroke="#DCD3EA" strokeWidth="2" />
      <path d="M260 22 V66 M232 44 H288" stroke="#DCD3EA" strokeWidth="2" />
      <rect x="24" y="30" width="46" height="122" rx="4" fill="#ECE3F7" />
      <circle cx="47" cy="64" r="9" fill="#B9A6D6" />
      <path d="M35 122 q0-44 12-44 q12 0 12 44 Z" fill="#B9A6D6" />
      <circle cx="126" cy="66" r="14" fill="#2B0F47" />
      <path d="M104 114 q0-36 22-36 q22 0 22 36 Z" fill="#2B0F47" />
      <circle cx="222" cy="80" r="11" fill="#FFB31A" />
      <path d="M205 114 q0-24 17-24 q17 0 17 24 Z" fill="#FFB31A" />
      <rect x="90" y="112" width="170" height="10" rx="4" fill="#5B2391" />
      <rect x="102" y="122" width="6" height="32" fill="#5B2391" />
      <rect x="242" y="122" width="6" height="32" fill="#5B2391" />
      <path d="M156 111 L174 103 L174 95 L156 103 Z M174 103 L192 111 L192 103 L174 95 Z" fill="#FFFFFF" stroke="#5B2391" strokeWidth="1.5" strokeLinejoin="round" />
      <g className="htw-float"><circle cx="176" cy="62" r="10" fill="#FFB31A" /><path d="M172 74 h8" stroke="#2B0F47" strokeWidth="2" strokeLinecap="round" /></g>
    </svg>
  );
}

export function OnlineScene() {
  return (
    <svg role="img" aria-label="A tutor teaching a live online class on a laptop, with group students" viewBox="0 0 320 170" className="h-auto w-full rounded-2xl">
      <rect width="320" height="170" fill="#EFE4FA" />
      <rect x="70" y="18" width="180" height="114" rx="8" fill="#2B0F47" />
      <rect x="78" y="26" width="164" height="98" rx="4" fill="#42205F" />
      <rect x="90" y="38" width="40" height="26" rx="2" fill="none" stroke="#8F72B5" strokeWidth="1.5" />
      <path d="M96 47 h20 M96 55 h28" stroke="#8F72B5" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="156" cy="66" r="14" fill="#EFE4FA" />
      <path d="M132 124 q0-40 24-40 q24 0 24 40 Z" fill="#D9C8F0" />
      <rect x="196" y="34" width="40" height="16" rx="8" fill="#E5484D" />
      <circle className="htw-blink" cx="205" cy="42" r="3" fill="#FFFFFF" />
      <text x="212" y="46" fontSize="9" fontWeight="700" fontFamily={sans} fill="#FFFFFF">LIVE</text>
      <rect x="200" y="72" width="34" height="22" rx="3" fill="#5B2391" /><circle cx="217" cy="81" r="5" fill="#FFB31A" />
      <rect x="200" y="98" width="34" height="22" rx="3" fill="#5B2391" /><circle cx="217" cy="107" r="5" fill="#D9C8F0" />
      <path d="M54 132 H266 L282 148 H38 Z" fill="#DCD3EA" />
    </svg>
  );
}

const figureBox = "h-auto w-full rounded-2xl bg-[#EFE4FA]";

export function ParentFigure() {
  return (
    <svg role="img" aria-label="A parent sending a tutor request from a phone" viewBox="0 0 240 190" className={figureBox}>
      <defs>
        <radialGradient id="pSkin" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#FFE6D3" /><stop offset="1" stopColor="#D99673" /></radialGradient>
        <linearGradient id="pBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B48BE0" /><stop offset="1" stopColor="#5B2391" /></linearGradient>
        <radialGradient id="pBubble" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E7DCF6" /></radialGradient>
      </defs>
      <ellipse cx="120" cy="178" rx="62" ry="8" fill="#2B0F47" opacity=".12" />
      <path d="M82 178 C82 122 96 94 120 94 C144 94 158 122 158 178 Z" fill="url(#pBody)" />
      <path d="M146 108 Q164 124 154 136" fill="none" stroke="#7E3DB8" strokeWidth="13" strokeLinecap="round" />
      <rect x="142" y="112" width="22" height="36" rx="5" fill="#2B0F47" /><rect x="145" y="116" width="16" height="26" rx="3" fill="#D9C8F0" />
      <circle cx="120" cy="60" r="25" fill="url(#pSkin)" />
      <path d="M95 58 Q96 30 120 32 Q146 30 146 58 Q140 44 120 44 Q102 44 95 58 Z" fill="#3B2A26" />
      <g className="htw-float">
        <path d="M170 30 h46 a12 12 0 0 1 12 12 v14 a12 12 0 0 1 -12 12 h-30 l-12 10 v-10 h-4 a12 12 0 0 1 -12 -12 v-14 a12 12 0 0 1 12 -12 z" fill="url(#pBubble)" />
        <circle cx="182" cy="49" r="3.5" fill="#5B2391" /><circle cx="194" cy="49" r="3.5" fill="#5B2391" /><circle cx="206" cy="49" r="3.5" fill="#5B2391" />
      </g>
    </svg>
  );
}

export function TeacherFigure() {
  return (
    <svg role="img" aria-label="A verified teacher with a graduation cap and a book" viewBox="0 0 240 190" className={figureBox}>
      <defs>
        <radialGradient id="tSkin" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#F6D2B5" /><stop offset="1" stopColor="#B8754F" /></radialGradient>
        <linearGradient id="tBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7E4BB0" /><stop offset="1" stopColor="#2B0F47" /></linearGradient>
        <linearGradient id="tBook" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7C46C" /><stop offset="1" stopColor="#E0912A" /></linearGradient>
        <radialGradient id="tBadge" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#4ADE80" /><stop offset="1" stopColor="#15803D" /></radialGradient>
      </defs>
      <ellipse cx="120" cy="178" rx="62" ry="8" fill="#2B0F47" opacity=".12" />
      <path d="M82 178 C82 122 96 94 120 94 C144 94 158 122 158 178 Z" fill="url(#tBody)" />
      <path d="M98 120 L130 114 L130 150 L98 156 Z" fill="url(#tBook)" /><path d="M130 114 L137 118 L137 154 L130 150 Z" fill="#FFF8EC" />
      <circle cx="120" cy="62" r="24" fill="url(#tSkin)" />
      <path d="M102 48 V58 Q120 66 138 58 V48 Z" fill="#3A1F5A" />
      <path d="M86 42 L120 28 L154 42 L120 56 Z" fill="#2B0F47" />
      <path d="M120 42 Q140 46 148 50 V70" fill="none" stroke="#FFB31A" strokeWidth="2.5" strokeLinecap="round" /><rect x="144" y="68" width="8" height="14" rx="3" fill="#FFB31A" />
      <g className="htw-float"><circle cx="178" cy="46" r="16" fill="url(#tBadge)" /><path d="M170 46 l6 6 l10 -12" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g>
    </svg>
  );
}

export function StudentFigure() {
  return (
    <svg role="img" aria-label="A student learning at a desk with an open book" viewBox="0 0 240 190" className={figureBox}>
      <defs>
        <radialGradient id="sSkin" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#FFE6D3" /><stop offset="1" stopColor="#D99673" /></radialGradient>
        <linearGradient id="sBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7C46C" /><stop offset="1" stopColor="#E0912A" /></linearGradient>
        <linearGradient id="sDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C9A8F0" /><stop offset="1" stopColor="#5B2391" /></linearGradient>
        <radialGradient id="sStar" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#FFE48A" /><stop offset="1" stopColor="#F5A524" /></radialGradient>
      </defs>
      <ellipse cx="120" cy="180" rx="80" ry="7" fill="#2B0F47" opacity=".12" />
      <path d="M96 150 C96 118 104 104 120 104 C136 104 144 118 144 150 Z" fill="url(#sBody)" />
      <circle cx="120" cy="80" r="21" fill="url(#sSkin)" />
      <path d="M99 78 Q100 56 120 57 Q141 56 141 78 Q134 66 120 67 Q106 66 99 78 Z" fill="#2B1E1B" />
      <path d="M48 140 L192 140 L204 150 L60 150 Z" fill="#D9C2F2" />
      <path d="M60 150 L204 150 L204 162 L60 162 Z" fill="url(#sDesk)" />
      <path d="M48 140 L60 150 L60 162 L48 152 Z" fill="#43176F" />
      <path d="M96 146 L120 138 L120 132 L96 140 Z M120 138 L144 146 L144 140 L120 132 Z" fill="#FFFFFF" stroke="#5B2391" strokeWidth="1.5" strokeLinejoin="round" />
      <g className="htw-float"><path d="M182 30 l6 12 l13 2 l-9.5 9 l2.5 13 l-12 -6.5 l-12 6.5 l2.5 -13 l-9.5 -9 l13 -2 z" fill="url(#sStar)" /></g>
    </svg>
  );
}

