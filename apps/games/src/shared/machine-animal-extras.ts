import { RopeJoint, type World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { isPowered } from './machine-signals.ts';
import { hasState, markState } from './machine-part-state.ts';
import type { AnimalProfile } from './machine-animal-profile.ts';
import { distance, nearestSeen } from './machine-animal-sight.ts';

type Of<M> = Extract<AnimalProfile, { mode: M }>;
type Tick = (think: boolean) => void;
const profileOf = <M extends AnimalProfile['mode']>(entry: Entry) => PARTS[entry.model.kind].animal as Of<M>;

/** A powered can opener opens food cans in reach. */
export const opener =
  (entry: Entry, cans: Entry[], items: Body[]): Tick =>
  () => {
    if (!isPowered(items, entry.model)) return;
    for (const can of cans)
      if (distance(entry, can) <= profileOf<'opener'>(entry).reach) markState(items, can.model.id, 'on');
  };

/** The monkey pedals its belt axle while it sees a banana. */
export const monkey =
  (world: World, entry: Entry, bananas: Entry[], items: Body[]): Tick =>
  (think) => {
    if (!think || !entry.axle) return;
    const on = !!nearestSeen(world, entry, bananas, profileOf<'monkey'>(entry).sight);
    if (on) markState(items, entry.model.id, 'on');
    if (entry.axle.isMotorEnabled() === on) return;
    entry.axle.enableMotor(on);
    entry.body.setAwake(true);
  };

/** A load jerking its rope taut at `pull` m/s draws the curtain open: it stops blocking sight and bodies. */
export function curtain(entry: Entry, items: Body[]): Tick {
  // The rope stops the load in the same step it goes taut, so the jerk is the speed one tick before.
  const before = new Map<unknown, number>();
  return () => {
    if (hasState(items, entry.model.id, 'on')) return;
    for (let edge = entry.body.getJointList(); edge; edge = edge.next) {
      if (!(edge.joint instanceof RopeJoint) || !edge.other) continue;
      const a = edge.joint.getAnchorA();
      const b = edge.joint.getAnchorB();
      const v = edge.other.getLinearVelocity();
      const jerk = before.get(edge.joint) ?? 0;
      before.set(edge.joint, Math.hypot(v.x, v.y));
      const taut = Math.hypot(a.x - b.x, a.y - b.y) >= edge.joint.getMaxLength() - 0.02;
      if (!taut || jerk < profileOf<'curtain'>(entry).pull) continue;
      markState(items, entry.model.id, 'on');
      for (let fixture = entry.body.getFixtureList(); fixture; fixture = fixture.getNext()) fixture.setSensor(true);
      return;
    }
  };
}

/** The lizard flicks a slow loose body in front of it up and forward, then rests. */
export function lizard(entry: Entry, entries: Entry[]): Tick {
  const profile = profileOf<'lizard'>(entry);
  const facing = entry.model.flip ? -1 : 1;
  let rest = 0;
  return (think) => {
    if (rest > 0) rest--;
    if (!think || rest > 0) return;
    const x = entry.body.getPosition().x;
    const target = entries.find(
      (other) =>
        other.body.isDynamic() &&
        !PARTS[other.model.kind].animal &&
        !other.body.getJointList() &&
        Math.hypot(other.body.getLinearVelocity().x, other.body.getLinearVelocity().y) < 1.5 &&
        (other.body.getPosition().x - x) * facing >= 0 &&
        distance(entry, other) <= profile.reach,
    );
    if (!target) return;
    const mass = target.body.getMass();
    target.body.setLinearVelocity({ x: 0, y: 0 });
    target.body.applyLinearImpulse(
      { x: facing * profile.toss * 0.5 * mass, y: -profile.toss * mass },
      target.body.getWorldCenter(),
      true,
    );
    rest = profile.cooldown;
  };
}
