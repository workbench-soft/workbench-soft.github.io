// Generated from src/paint/engine/layer-icon.ts. Do not edit directly.
const paths = {
  visible: ['M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z', 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
  hidden: [
    'm3 3 18 18',
    'M10.5 5.1A11 11 0 0 1 12 5c7 0 10 7 10 7a18 18 0 0 1-3.3 4.2',
    'M6.5 6.5C3.5 8.5 2 12 2 12s3 7 10 7c2 0 3.8-.6 5.3-1.5',
  ],
  locked: ['M6 11h12v10H6Z', 'M8 11V7a4 4 0 0 1 8 0v4'],
  unlocked: ['M6 11h12v10H6Z', 'M8 11V7a4 4 0 0 1 7.5-2'],
};
export function setLayerIcon(button, kind) {
  if (button.dataset.icon === kind) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const [name, value] of Object.entries({
    viewBox: '0 0 24 24',
    width: '18',
    height: '18',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.6',
    'aria-hidden': 'true',
  }))
    svg.setAttribute(name, value);
  for (const data of paths[kind]) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', data);
    svg.append(path);
  }
  button.replaceChildren(svg);
  button.dataset.icon = kind;
}
