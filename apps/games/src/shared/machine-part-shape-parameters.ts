import type { InstanceParameter } from './machine-instance-parameters.ts';
import { PARTS } from './machine-catalog.ts';
import { SIZE_MAX, SIZE_MIN, stretchAxis } from './machine-part-shape.ts';

type Kind = keyof typeof PARTS;
const cache = new Map<Kind, readonly InstanceParameter[]>();

function shapeParameters(kind: Kind): InstanceParameter[] {
  const axis = stretchAxis(kind);
  if (!axis) return [];
  const length = Math.round(PARTS[kind][axis]);
  return [
    Object.freeze({
      key: 'size',
      kind: 'integer',
      label: 'Length',
      unit: 'px',
      min: SIZE_MIN,
      max: SIZE_MAX,
      defaultValue: Math.max(SIZE_MIN, Math.min(SIZE_MAX, length)),
    } as const),
    Object.freeze({ key: 'flip', kind: 'boolean', label: 'Mirrored', defaultValue: false } as const),
  ];
}

/** Appends the G13 length and mirror parameters to a kind's own parameters. */
export function withShapeParameters(
  kind: Kind,
  base: (kind: Kind) => readonly InstanceParameter[],
): readonly InstanceParameter[] {
  let found = cache.get(kind);
  if (!found) {
    const shape = shapeParameters(kind);
    found = shape.length ? Object.freeze([...base(kind), ...shape]) : base(kind);
    cache.set(kind, found);
  }
  return found;
}
