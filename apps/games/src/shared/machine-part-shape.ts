import { PARTS } from './machine-catalog.ts';
import { drawnMesh, type DrawnPath } from './machine-drawn-path.ts';
import type { PartSpec } from './machine-materials.ts';

type Kind = keyof typeof PARTS;
type Shaped = { kind: Kind; size?: number; flip?: boolean; path?: DrawnPath };

/** Grid step of the stretch handles, in world px. */
export const SIZE_STEP = 10;
export const SIZE_MIN = 40;
export const SIZE_MAX = 600;

// Only plain boards and walls stretch; any mechanism flag keeps the authored shape.
const PLAIN = new Set(['name', 'w', 'h', 'color', 'round', 'sphere', 'fixed', 'category', 'friction', 'restitution']);
const LONG = 2.5;
const axes = new Map<Kind, 'w' | 'h' | undefined>();

function plainAxis(spec: PartSpec): 'w' | 'h' | undefined {
  if (!spec.fixed || spec.round) return undefined;
  const extra = Object.keys(spec).filter((key) => !PLAIN.has(key));
  if (extra.some((key) => key !== 'detail' && key !== 'oneWay' && key !== 'belt' && key !== 'stretch'))
    return undefined;
  if (spec.w >= spec.h * LONG) return 'w';
  return spec.h >= spec.w * LONG ? 'h' : undefined;
}

/** The axis a part kind stretches along, or undefined for a fixed shape. */
export function stretchAxis(kind: Kind): 'w' | 'h' | undefined {
  if (!axes.has(kind)) {
    const spec: PartSpec = PARTS[kind];
    axes.set(kind, spec.stretch ?? plainAxis(spec));
  }
  return axes.get(kind);
}

export const stretchable = (kind: Kind) => stretchAxis(kind) !== undefined;

/** Length along the stretch axis, or undefined for a fixed shape. */
export function partLength(part: Shaped): number | undefined {
  const axis = stretchAxis(part.kind);
  return axis && (part.size ?? PARTS[part.kind][axis]);
}

/** Snaps a dragged length to the grid and the allowed range. */
export function snapSize(length: number): number {
  const stepped = Math.round(length / SIZE_STEP) * SIZE_STEP;
  return Math.max(SIZE_MIN, Math.min(SIZE_MAX, stepped));
}

/** The catalogue spec with this part's length and mirror applied. */
export function shapedSpec(part: Shaped): PartSpec {
  const spec: PartSpec = PARTS[part.kind];
  const mesh = part.path && drawnMesh(part.path);
  if (mesh) return { ...spec, w: 2 * mesh.half[0], h: 2 * mesh.half[1], mesh };
  if (part.size === undefined && !part.flip) return spec;
  const axis = stretchAxis(part.kind);
  if (!axis) return spec;
  const next: PartSpec = { ...spec };
  if (part.size !== undefined) {
    next[axis] = part.size;
    // Axis-aligned compound walls, such as a pipe's, stretch with the part.
    const k = part.size / spec[axis];
    const at = axis === 'w' ? 'x' : 'y';
    if (spec.fixtures)
      next.fixtures = spec.fixtures.map((box) => ({ ...box, [at]: box[at] * k, [axis]: box[axis] * k }));
  }
  if (part.flip && spec.belt !== undefined) next.belt = -spec.belt;
  return next;
}

/**
 * The pose a mirror action writes: the shape reflects across the vertical through its centre.
 * `flip` stays explicit, since an edit merges over the stored part.
 */
export function mirrored<T extends Shaped & { a: number }>(part: T): T {
  return { ...part, a: part.a === 0 ? 0 : -part.a, flip: !part.flip };
}
