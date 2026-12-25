import { quatFromAngle } from './machine-space.ts';
import type { Part } from './machine.ts';
import { rotate, subtract } from './spatial/spatial-pose.ts';

const PARALLEL = 0.9999;
const AXIAL_GAP_PX = 0.5;
type Vec = { x: number; y: number; z: number };
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;
const at = ({ x, y, z = 0 }: Part): Vec => ({ x, y, z });
const turned = (part: Part, local: Vec) => {
  const [x, y, z, w] = part.q ?? quatFromAngle(part.a);
  return rotate({ x, y, z, w }, local);
};

/** Where the pinion sits in the frame of the rack, when both lie in one plane of any tilt. */
export function spatialRackPose({ rack, pinion }: { rack: Part; pinion: Part }) {
  const flat = turned(rack, { x: 0, y: 0, z: 1 });
  const d = subtract(at(pinion), at(rack));
  if (Math.abs(dot(flat, turned(pinion, { x: 0, y: 0, z: 1 }))) < PARALLEL) return;
  if (Math.abs(dot(d, flat)) > AXIAL_GAP_PX) return;
  const along = dot(d, turned(rack, { x: 1, y: 0, z: 0 }));
  return { rack, pinion, along, normal: dot(d, turned(rack, { x: 0, y: 1, z: 0 })) };
}
