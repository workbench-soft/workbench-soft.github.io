import { PARTS, type Kind } from '../../shared/machine.ts';
import { basicPartKinds } from '../../kinetic/basic-parts.ts';
import { defaultOrientation } from '../../shared/machine-mechanism-actions.ts';

type BasicKind = (typeof basicPartKinds)[number];
const kinds = new Set<Kind>(basicPartKinds);
export const isBasicIcon = (kind: Kind): kind is BasicKind => kinds.has(kind);

function detail(kind: BasicKind) {
  switch (kind) {
    case 'ball':
      return <ellipse cx="-6" cy="-7" rx="7" ry="4" transform="rotate(-35)" fill="#fff3d4" />;
    case 'crate':
      return (
        <g fill="none" stroke="#633e2e" stroke-width="3">
          <rect x="-18" y="-18" width="36" height="36" rx="2" />
          <path d="M-9.6 -18V18M9.6 -18V18" stroke-width="1" />
          <path d="M-17 -17L17 17M17 -17L-17 17" />
        </g>
      );
    case 'domino':
      return (
        <g fill="#51473b">
          <path d="M-7 0H7" stroke="#685947" stroke-width="2" />
          <circle cy="-15" r="2.5" />
          <circle cy="15" r="2.5" />
        </g>
      );
    case 'beam':
    case 'ramp':
      return <path d="M-32 -3H32" stroke="#e7f0fc" stroke-width="2" stroke-linecap="round" />;
    case 'wheel':
      return (
        <g fill="none" stroke="#182b40" stroke-width="3" stroke-linecap="round">
          <circle r="17" />
          <path d="M0 -17V17M-17 0H17M-12 -12L12 12M12 -12L-12 12" />
          <circle r="5" fill="#182b40" />
        </g>
      );
    case 'paddle':
      return (
        <g fill="#182b40">
          <circle r="5" />
          <path d="M0 -2H22V2H0Z" />
        </g>
      );
    case 'cushion':
      return (
        <path
          d="M-24 3V-3M-16 3V-3M-8 3V-3M0 3V-3M8 3V-3M16 3V-3M24 3V-3"
          stroke="#425984"
          stroke-width="2"
          stroke-linecap="round"
        />
      );
  }
}

export function BasicPartIcon({ kind }: { kind: BasicKind }) {
  const part = PARTS[kind];
  const scale = Math.min(76 / part.w, 48 / part.h, 1);
  const w = part.w * scale;
  const h = part.h * scale;
  const angle = (defaultOrientation(kind) * 180) / Math.PI;
  return (
    <svg viewBox="0 0 100 64" aria-hidden="true" data-preview="basic">
      <g transform={`translate(50 32) rotate(${angle})`}>
        {part.round ? (
          <circle r={w / 2} fill={part.color} stroke="#0c1420" stroke-width="2" />
        ) : (
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3" fill={part.color} stroke="#0c1420" stroke-width="2" />
        )}
        {detail(kind)}
      </g>
    </svg>
  );
}
