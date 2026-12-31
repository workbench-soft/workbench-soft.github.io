const background = '#111923';
const mark = `
  <path d="M36 35V73" fill="none" stroke="#67e8bc" stroke-width="9" stroke-linecap="round"/>
  <path d="M54 43L43 54L68 73" fill="none" stroke="#e2f5e9" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="66" cy="36" r="8" fill="#ffd166"/>
  <circle cx="37" cy="54" r="3" fill="${background}"/>
`;

export const kineticIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 108 108">
  <rect width="108" height="108" fill="${background}"/>
  ${mark}
</svg>`;

export const kineticSplash = `<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732" viewBox="0 0 2732 2732">
  <rect width="2732" height="2732" fill="${background}"/>
  <g transform="translate(1042 1042) scale(6)">${mark}</g>
</svg>`;
