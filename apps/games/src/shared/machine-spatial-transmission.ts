import { quatFromAngle } from './machine-space.ts';
import { PARTS, type Part } from './machine.ts';
import { rotate } from './spatial/spatial-pose.ts';

const PARALLEL = 0.9999;
const AXIAL_GAP_PX = 0.5;

export function spatialAxle(part: Part) {
  const [x, y, z, w] = part.q ?? quatFromAngle(part.a);
  return rotate({ x, y, z, w }, { x: 0, y: 0, z: 1 });
}

export function spatialTransmissionSpan(a: Part, b: Part): number | undefined {
  const first = PARTS[a.kind];
  const second = PARTS[b.kind];
  // The legacy wheel has no anchored rotor. Of the belt runners, only the generator is ready.
  if (!first.transmission || !second.transmission) return undefined;
  if ([first, second].some(({ runner }) => runner && runner.mode !== 'generator')) return undefined;
  const aAxis = spatialAxle(a);
  const bAxis = spatialAxle(b);
  const alignment = aAxis.x * bAxis.x + aAxis.y * bAxis.y + aAxis.z * bAxis.z;
  if (Math.abs(alignment) < PARALLEL) return undefined;
  const x = b.x - a.x;
  const y = b.y - a.y;
  const z = (b.z ?? 0) - (a.z ?? 0);
  if (Math.abs(x * aAxis.x + y * aAxis.y + z * aAxis.z) > AXIAL_GAP_PX) return undefined;
  if (Math.abs(x * bAxis.x + y * bAxis.y + z * bAxis.z) > AXIAL_GAP_PX) return undefined;
  return Math.hypot(x, y, z);
}
