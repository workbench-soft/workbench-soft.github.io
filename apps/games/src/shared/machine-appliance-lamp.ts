import { RopeJoint } from 'planck';
import type { Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { isPowered } from './machine-signals.ts';
import { clearState, markState } from './machine-part-state.ts';
import type { ApplianceProfile } from './machine-appliance-profile.ts';

type Lamp = Extract<ApplianceProfile, { mode: 'lamp' }>;
const COOLDOWN = 30;

/** A desk lamp shines while it has power and its pull-cord switch is on. The switch starts on. */
export const lampLit = (items: Body[], part: Body) => part.switchOn !== false && isPowered(items, part);

/**
 * A load that jerks the cord taut at `pull` m/s flips the lamp's switch. The rope stops the load in
 * the same step it goes taut, so the jerk is the load speed one tick before. The cord re-arms once slack.
 */
export function lampCord(entry: Entry, items: Body[], profile: Lamp) {
  const before = new Map<RopeJoint, number>();
  const spent = new Set<RopeJoint>();
  let tick = 0;
  let last = -COOLDOWN;
  return () => {
    tick++;
    for (let edge = entry.body.getJointList(); edge; edge = edge.next) {
      const joint = edge.joint;
      if (!(joint instanceof RopeJoint) || !edge.other) continue;
      const a = joint.getAnchorA();
      const b = joint.getAnchorB();
      const v = edge.other.getLinearVelocity();
      const jerk = before.get(joint) ?? 0;
      before.set(joint, Math.hypot(v.x, v.y));
      if (Math.hypot(a.x - b.x, a.y - b.y) < joint.getMaxLength() - 0.02) {
        spent.delete(joint);
        continue;
      }
      if (spent.has(joint) || jerk < profile.pull || tick - last < COOLDOWN) continue;
      spent.add(joint);
      last = tick;
      entry.model.switchOn = entry.model.switchOn === false;
    }
    if (lampLit(items, entry.model)) markState(items, entry.model.id, 'on');
    else clearState(items, entry.model.id, 'on');
  };
}
