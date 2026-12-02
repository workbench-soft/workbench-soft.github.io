export const PARTS = {
  ball: { w: 44, h: 44, fixed: false, color: '#f6b85b', round: true },
  crate: { w: 48, h: 48, fixed: false, color: '#d99160', round: false },
  domino: { w: 16, h: 64, fixed: false, color: '#e4d0a0', round: false },
  beam: { w: 150, h: 16, fixed: true, color: '#a4b9ca', round: false },
  ramp: { w: 150, h: 16, fixed: true, color: '#8cbfb0', round: false },
  bumper: { w: 80, h: 18, fixed: true, color: '#f18a9b', round: false },
  wheel: { w: 76, h: 76, fixed: true, color: '#81a8f5', round: true },
  paddle: { w: 124, h: 18, fixed: true, color: '#bca4f8', round: false },
} as const;

export type Kind = keyof typeof PARTS;
export type Part = { id: string; kind: Kind; x: number; y: number; a: number };
export type Body = Part & { vx: number; vy: number; spin: number };
export type Link = { id: string; from: string; to: string; length: number };
export type Blueprint = { parts: Part[]; links: Link[] };
export const LIMIT = 240;
export const WORLD = 8192;
export const STEP = 1 / 60;

export function isPart(value: unknown): value is Part {
  if (!value || typeof value !== 'object') return false;
  const p = value as Part;
  return (
    typeof p.id === 'string' &&
    /^[a-zA-Z0-9-]{1,48}$/.test(p.id) &&
    typeof p.kind === 'string' &&
    Object.hasOwn(PARTS, p.kind) &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    Number.isFinite(p.a) &&
    Math.abs(p.x) <= WORLD &&
    Math.abs(p.y) <= WORLD &&
    Math.abs(p.a) <= 10000
  );
}

export function seed(): Blueprint {
  return {
    parts: [
      { id: 'ball-1', kind: 'ball', x: 220, y: 105, a: 0 },
      { id: 'ramp-1', kind: 'ramp', x: 274, y: 188, a: 0.3 },
      { id: 'ramp-2', kind: 'ramp', x: 433, y: 278, a: 0.3 },
      { id: 'paddle-1', kind: 'paddle', x: 565, y: 360, a: 0 },
      { id: 'beam-1', kind: 'beam', x: 697, y: 460, a: 0 },
      ...Array.from({ length: 4 }, (_, i): Part => ({
        id: 'domino-' + i,
        kind: 'domino',
        x: 650 + i * 29,
        y: 418,
        a: 0,
      })),
    ],
    links: [],
  };
}

export function bodies(blueprint: Blueprint): Body[] {
  return blueprint.parts.map((p) => ({ ...p, vx: 0, vy: 0, spin: 0 }));
}
