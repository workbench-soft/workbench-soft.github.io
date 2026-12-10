import { PARTS, type Body } from '../src/shared/machine.ts';
import { spatialPoseTail, type FramePose } from '../src/shared/machine-space-frame.ts';

const KEYFRAME_INTERVAL = 15;
const previous = new WeakMap<Body[], Map<string, string>>();

export function framePoses(live: Body[]): FramePose[] {
  return live
    .filter((body) => {
      const spec = PARTS[body.kind];
      return !spec.fixed || spec.motor !== undefined || !!spec.transmission;
    })
    .map((body): FramePose => [
      body.id,
      Math.round(body.x * 10) / 10,
      Math.round(body.y * 10) / 10,
      Math.round(body.a * 1000) / 1000,
      ...spatialPoseTail(body),
    ]);
}

// The client already applies pose updates by ID without removing omitted bodies.
// Full room snapshots handle joins and resets; periodic keyframes bound resync time.
export function deltaFramePoses(live: Body[], frame: number, scope = live): FramePose[] {
  const poses = framePoses(live);
  const last = previous.get(scope);
  previous.set(scope, new Map(poses.map((pose) => [pose[0], pose.join()])));
  if (!last || frame % KEYFRAME_INTERVAL === 0) return poses;
  return poses.filter((pose) => last.get(pose[0]) !== pose.join());
}
