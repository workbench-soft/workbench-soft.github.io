import { HOIST_OFFSETS } from './machine-cable-ports.ts';
import { PPM } from './machine-physics-scale.ts';
import { PARTS, type Part } from './machine.ts';

function clearance(block: Part, load: Part) {
  const { w, h } = PARTS[block.kind];
  const cargo = PARTS[load.kind];
  const hub = Math.min(h / 2, w / 2 - HOIST_OFFSETS.hoistRight);
  const radius = cargo.fixtures ? 0 : Math.min(cargo.w / 2 - Math.abs(cargo.massOffsetX ?? 0), cargo.h / 2);
  return (hub + radius) / PPM;
}

/** Rope of a hoist in metres: the left strand, the right one as many times as the ratio, and the slack. */
export const hoistTotal = ({ kind }: Part, left: number, right: number) =>
  left + (PARTS[kind].hoistRatio ?? 1) * right + (PARTS[kind].hoistSlack ?? 0) / PPM;

/** The longest each strand gets, in metres, once the other load has reached the block. */
export function strandRoom(block: Part, a: Part, b: Part, left: number, right: number): [number, number] {
  const ratio = PARTS[block.kind].hoistRatio ?? 1;
  const minLeft = Math.min(left, clearance(block, a));
  const minRight = Math.min(right, clearance(block, b));
  const total = hoistTotal(block, left, right);
  return [total - ratio * minRight, (total - minLeft) / ratio];
}
