export const kineticShare = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#243240" stroke-width="1"/>
    </pattern>
    <linearGradient id="board" x2="1" y2="1">
      <stop stop-color="#182c3e"/>
      <stop offset="1" stop-color="#10202d"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#111923"/>
  <rect x="558" y="56" width="586" height="518" rx="26" fill="url(#board)" stroke="#30485a" stroke-width="2"/>
  <rect x="558" y="56" width="586" height="518" rx="26" fill="url(#grid)"/>
  <path d="M612 473H1092" fill="none" stroke="#486074" stroke-width="3" stroke-dasharray="8 10"/>
  <path d="M638 264L884 473H638Z" fill="#203c49" stroke="#6addca" stroke-width="5" stroke-linejoin="round"/>
  <path d="M657 246l113 96" fill="none" stroke="#83a6a6" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 16"/>
  <circle cx="757" cy="322" r="34" fill="#ffbd69" stroke="#ffe3b9" stroke-width="5"/>
  <path d="M746 310a13 13 0 0 1 10-5" fill="none" stroke="#fff0d8" stroke-width="4" stroke-linecap="round"/>
  <g fill="#ef8278" stroke="#ffc6b9" stroke-width="3">
    <rect x="919" y="365" width="18" height="104" rx="4" transform="rotate(-34 928 469)"/>
    <rect x="963" y="357" width="18" height="112" rx="4" transform="rotate(-17 972 469)"/>
    <rect x="1009" y="355" width="18" height="114" rx="4"/>
    <rect x="1056" y="355" width="18" height="114" rx="4"/>
  </g>
  <path d="M1035 323l13-17m8 22 22-10" fill="none" stroke="#ffbd69" stroke-width="4" stroke-linecap="round"/>
  <g font-family="Segoe UI, Arial, sans-serif">
    <text x="72" y="152" fill="#6addca" font-size="21" font-weight="700" letter-spacing="4">WORKBENCH GAMES</text>
    <text x="68" y="261" fill="#f2f7fa" font-size="106" font-weight="700" letter-spacing="-5">Kinetic</text>
    <text x="68" y="363" fill="#f2f7fa" font-size="106" font-weight="700" letter-spacing="-5">Studio</text>
    <text x="74" y="451" fill="#c3d4df" font-size="34">Build chain reactions.</text>
    <text x="74" y="495" fill="#c3d4df" font-size="34">Solve physics puzzles.</text>
  </g>
</svg>`;
