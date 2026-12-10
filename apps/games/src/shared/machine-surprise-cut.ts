import type { Joint, Vec2, World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { markState } from './machine-part-state.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { touching } from './machine-fire-strikes.ts';
import { isBalloon, popBalloon } from './machine-surprise-pop.ts';

// Distance in metres from `p` to the segment a..b.
function segmentDistance(p: Vec2, a: Vec2, b: Vec2) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

function ropesNear(world: World, at: Vec2, reach: number): Joint[] {
  const found: Joint[] = [];
  for (let joint = world.getJointList(); joint; joint = joint.getNext())
    if (joint.getType() === 'rope-joint' && segmentDistance(at, joint.getAnchorA(), joint.getAnchorB()) <= reach)
      found.push(joint);
  return found;
}

// A moving part presses the handle from above or below.
function pressed(entry: Entry, entries: Entry[]) {
  return entries.some(({ body }) => {
    if (body === entry.body || !body.isDynamic()) return false;
    const v = body.getLinearVelocity();
    return Math.hypot(v.x, v.y) > 1 && touching(entry.body, body);
  });
}

/** G11: scissors snip once. Each rope at the blades is cut and both its ends are marked `cut`. */
export function scissorsUpdater(world: World, entries: Entry[], items: Body[]) {
  const blades = entries.filter(({ model }) => PARTS[model.kind].surprise?.mode === 'scissors');
  if (!blades.length) return () => {};
  const ids = new Map(entries.map((entry) => [entry.body, entry.model.id]));
  const done = new Set<Entry>();
  return () => {
    for (const blade of blades) {
      if (done.has(blade) || (!hasSignal(items, blade.model.id) && !pressed(blade, entries))) continue;
      done.add(blade);
      markState(items, blade.model.id, 'on');
      const profile = PARTS[blade.model.kind].surprise as { reach: number };
      const at = blade.body.getPosition();
      for (const joint of ropesNear(world, at, profile.reach / PPM)) {
        for (const body of [joint.getBodyA(), joint.getBodyB()]) {
          const id = ids.get(body);
          if (id) markState(items, id, 'cut');
        }
        world.destroyJoint(joint);
      }
      for (const other of entries)
        if (isBalloon(other) && touching(blade.body, other.body)) popBalloon(world, other, items);
    }
  };
}
