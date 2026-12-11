import type { Body as PhysicsBody, World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { markState } from './machine-part-state.ts';

type Update = () => void;

/** A stable angle in [-1, 1) from a part id and its hit count: replays repeat it. */
export function scatterUnit(id: string, hit: number): number {
  let hash = 2166136261 ^ hit;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507) ^ (hash >>> 13);
  return (hash >>> 0) / 2 ** 31 - 1;
}

function turn(body: PhysicsBody, angle: number) {
  const v = body.getLinearVelocity();
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  body.setLinearVelocity({ x: v.x * cos - v.y * sin, y: v.x * sin + v.y * cos });
}

// A broken part turns to falling shards: its walls stop colliding.
export function shatter(entry: Entry, items: Body[]) {
  markState(items, entry.model.id, 'broken');
  for (let f = entry.body.getFixtureList(); f; f = f.getNext()) f.setSensor(true);
  if (!entry.body.isDynamic()) entry.body.setDynamic();
  entry.body.setAwake(true);
}

// Rebounds count once the impulse changes the speed by more than 1 m/s; resting contact stays below.
/** Contacts of G04 parts: they settle after the step, so effects apply before the next one. */
export function impactUpdater(world: World, entries: Entry[], items: Body[]): Update {
  const byBody = new Map(entries.map((entry) => [entry.body, entry]));
  const hits = new Map<Entry, number>();
  const pending: Update[] = [];
  world.on('post-solve', (contact, impulse) => {
    const total = impulse.normalImpulses.reduce((sum, value) => sum + value, 0);
    const pair = [contact.getFixtureA().getBody(), contact.getFixtureB().getBody()];
    for (const [self, other] of [pair, pair.toReversed()]) {
      const entry = byBody.get(self);
      const prop = entry && PARTS[entry.model.kind].prop;
      if (!entry || !prop) continue;
      if (prop.mode === 'fragile' && total >= prop.impulse && !hits.has(entry)) {
        hits.set(entry, 1);
        pending.push(() => shatter(entry, items));
      }
      if (prop.mode === 'scatter' && other.isDynamic() && total > other.getMass()) {
        const count = (hits.get(entry) ?? 0) + 1;
        hits.set(entry, count);
        pending.push(() => turn(other, scatterUnit(entry.model.id, count) * prop.spread));
      }
      if (prop.mode === 'ball' && prop.boost && total > self.getMass()) {
        pending.push(() => {
          const v = self.getLinearVelocity();
          const speed = Math.hypot(v.x, v.y);
          const gain = Math.min(prop.boost!, (prop.top ?? Infinity) / Math.max(speed, 1e-6));
          if (gain > 1) self.setLinearVelocity({ x: v.x * gain, y: v.y * gain });
        });
      }
    }
  });
  return () => {
    for (const update of pending.splice(0)) update();
  };
}
