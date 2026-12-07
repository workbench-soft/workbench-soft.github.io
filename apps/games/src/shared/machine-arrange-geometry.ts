import { PARTS, type Part } from './machine.ts';
import type { ArrangeOperation } from './machine-arrange-command.ts';

const order = (a: Part, b: Part) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const zero = (value: number) => (Math.abs(value) < 1e-12 ? 0 : value);
export const arrangeAngle = (angle: number) => zero(Math.atan2(Math.sin(angle), Math.cos(angle)));

export function arrangementCentre(parts: readonly Part[]) {
  const sorted = parts.toSorted(order);
  return {
    x: sorted.reduce((sum, part) => sum + part.x, 0) / (sorted.length || 1),
    y: sorted.reduce((sum, part) => sum + part.y, 0) / (sorted.length || 1),
  };
}

export function arrangementBounds(part: Part) {
  const spec = PARTS[part.kind],
    c = Math.abs(Math.cos(part.a)),
    s = Math.abs(Math.sin(part.a)),
    x = spec.round ? spec.w / 2 : (spec.w * c + spec.h * s) / 2,
    y = spec.round ? spec.w / 2 : (spec.w * s + spec.h * c) / 2;
  return { left: part.x - x, right: part.x + x, top: part.y - y, bottom: part.y + y };
}

// Geometry preserves source ordering and all settings; admission validates the complete result.
export function arrangedParts(parts: readonly Part[], operation: ArrangeOperation): Part[] {
  if (!parts.length) return [];
  if (operation.t === 'rotate') {
    const angle = arrangeAngle(operation.angle),
      centre = arrangementCentre(parts);
    if (!angle) return parts.map((part) => ({ ...part }));
    const c = zero(Math.cos(angle)),
      s = zero(Math.sin(angle));
    return parts.map((part) => ({
      ...part,
      x: centre.x + (part.x - centre.x) * c - (part.y - centre.y) * s,
      y: centre.y + (part.x - centre.x) * s + (part.y - centre.y) * c,
      a: arrangeAngle(part.a + angle),
    }));
  }
  const axis = operation.axis;
  if (operation.t === 'distribute') {
    const sorted = parts.toSorted((a, b) => a[axis] - b[axis] || order(a, b));
    const first = sorted[0][axis],
      last = sorted.at(-1)![axis],
      positions = new Map(
        sorted.map((part, i) => [
          part.id,
          i === 0 || i === sorted.length - 1 ? part[axis] : first + ((last - first) * i) / (sorted.length - 1),
        ]),
      );
    return parts.map((part) => ({ ...part, [axis]: positions.get(part.id)! }));
  }
  const start = axis === 'x' ? 'left' : 'top',
    end = axis === 'x' ? 'right' : 'bottom';
  const bounds = parts.map(arrangementBounds),
    low = Math.min(...bounds.map((box) => box[start])),
    high = Math.max(...bounds.map((box) => box[end]));
  const target = operation.anchor === 'start' ? low : operation.anchor === 'end' ? high : (low + high) / 2;
  return parts.map((part, i) => {
    const edge =
      operation.anchor === 'start' ? bounds[i][start] : operation.anchor === 'end' ? bounds[i][end] : part[axis];
    const delta = target - edge;
    // Ignore only sub-nanopixel rounding residue so repeating Align is a genuine no-op.
    return { ...part, [axis]: Math.abs(delta) < 1e-9 ? part[axis] : part[axis] + delta };
  });
}
