import { PARTS, type Body } from '../src/shared/machine.ts';

type Pose = [string, number, number, number];
const KEYFRAME_INTERVAL = 15;
const previous = new WeakMap<Body[], Map<string, Pose>>();

export function framePoses(live: Body[]): Pose[] {
  return live
    .filter((body) => {
      const spec = PARTS[body.kind];
      return !spec.fixed || spec.motor !== undefined || !!spec.transmission;
    })
    .map((body): Pose => [
      body.id,
      Math.round(body.x * 10) / 10,
      Math.round(body.y * 10) / 10,
      Math.round(body.a * 1000) / 1000,
    ]);
}

// The client already applies pose updates by ID without removing omitted bodies.
// Full room snapshots handle joins and resets; periodic keyframes bound resync time.
export function deltaFramePoses(live: Body[], frame: number, scope = live): Pose[] {
  const poses = framePoses(live);
  const last = previous.get(scope);
  previous.set(scope, new Map(poses.map((pose) => [pose[0], pose])));
  if (!last || frame % KEYFRAME_INTERVAL === 0) return poses;
  return poses.filter(([id, x, y, a]) => {
    const old = last.get(id);
    return !old || old[1] !== x || old[2] !== y || old[3] !== a;
  });
}
