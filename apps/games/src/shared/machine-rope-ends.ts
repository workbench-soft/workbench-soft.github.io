import { PARTS, type Part } from './machine.ts';
import { quatFromAngle } from './machine-space.ts';
import { add, dot, sub, turn, type V3 } from './machine-tunnel-frame.ts';
import { shapedSpec } from './machine-part-shape.ts';

// G05: a rope ties to the end of a `ropeEnds` part nearer the other part, else to its centre.
function endOffset(self: Part, other: Part) {
  if (!PARTS[self.kind].ropeEnds) return 0;
  const along = (other.x - self.x) * Math.cos(self.a) + (other.y - self.y) * Math.sin(self.a);
  return (along < 0 ? -1 : 1) * (shapedSpec(self).w / 2);
}

/** The rope end in world pixels. */
export function ropeEnd(self: Part, other: Part): { x: number; y: number } {
  const offset = endOffset(self, other);
  return { x: self.x + offset * Math.cos(self.a), y: self.y + offset * Math.sin(self.a) };
}

/** The rope end in the part's own frame, in pixels. */
export function localRopeEnd(self: Part, other: Part): { x: number; y: number } {
  return { x: endOffset(self, other), y: 0 };
}

const place = (part: Part): V3 => [part.x, part.y, part.z ?? 0];

/** The same rule in depth: px from the centre along the part's own length. */
export function spatialRopeOffset(self: Part, other: Part): number {
  if (!PARTS[self.kind].ropeEnds) return 0;
  const length = turn(self.q ?? quatFromAngle(self.a), [1, 0, 0]);
  return ((dot(length, sub(place(other), place(self))) < 0 ? -1 : 1) * shapedSpec(self).w) / 2;
}

/** The rope end of a spatial part in world pixels. */
export function ropeAnchorPoint(self: Part, other: Part): V3 {
  return add(place(self), turn(self.q ?? quatFromAngle(self.a), [spatialRopeOffset(self, other), 0, 0]));
}
