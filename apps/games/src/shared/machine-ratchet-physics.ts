import type { RevoluteJoint } from 'planck';
import { PARTS } from './machine-catalog.ts';
import type { Entry } from './machine-physics-bodies.ts';

const FORWARD_LIMIT = -1e8;

export function ratchetUpdater(entries: readonly Entry[]) {
  const ratchets: { axle: RevoluteJoint; pitch: number; stop: number }[] = [];
  for (const { model, axle } of entries) {
    const pitch = PARTS[model.kind].ratchet;
    if (!pitch || !axle) continue;
    axle.enableLimit(true);
    axle.setLimits(FORWARD_LIMIT, 0);
    ratchets.push({ axle, pitch, stop: 0 });
  }
  return () => {
    for (const gear of ratchets) {
      const latest = -Math.floor(-gear.axle.getJointAngle() / gear.pitch) * gear.pitch;
      if (latest >= gear.stop) continue;
      gear.stop = latest;
      gear.axle.setLimits(FORWARD_LIMIT, latest);
    }
  };
}
