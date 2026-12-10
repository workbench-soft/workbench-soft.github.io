import type { PrismaticJoint } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { touching } from './machine-fire-strikes.ts';
import { markState } from './machine-part-state.ts';
import { effectiveSlide } from './machine-linear-settings.ts';

function slideJoint(entry: Entry): PrismaticJoint | undefined {
  for (let edge = entry.body.getJointList(); edge; edge = edge.next)
    if (edge.joint?.getType() === 'prismatic-joint') return edge.joint as PrismaticJoint;
  return undefined;
}

/**
 * G03: the spring glove punches out on HIGH and pulls back on LOW; the
 * latch hammer swings once its latch lets go. While a striker moves, each
 * part it touches is marked `hit`.
 */
export function strikeUpdater(entries: Entry[], items: Body[]) {
  const strikers = entries.filter(({ model }) => PARTS[model.kind].strike);
  if (!strikers.length) return () => {};
  return () => {
    for (const entry of strikers) {
      const { model, body } = entry;
      const spec = PARTS[model.kind];
      const joint = spec.slide ? slideJoint(entry) : undefined;
      if (joint && spec.slide) {
        const speed = Math.abs(effectiveSlide(model, spec.slide).speed ?? 0) / PPM;
        joint.setMotorSpeed(hasSignal(items, model.id) ? speed : -speed);
        body.setAwake(true);
      }
      const v = body.getLinearVelocity();
      if (Math.hypot(v.x, v.y) < 0.5 && Math.abs(body.getAngularVelocity()) < 0.5) continue;
      for (const other of entries)
        if (other !== entry && touching(body, other.body)) markState(items, other.model.id, 'hit');
    }
  };
}
