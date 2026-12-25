import type { Body } from './machine.ts';
import { isPowered } from './machine-signals.ts';
import { clearState, markState } from './machine-part-state.ts';
import type { ApplianceProfile } from './machine-appliance-profile.ts';
import type { Realm, Thing } from './machine-realm.ts';

type Lamp = Extract<ApplianceProfile, { mode: 'lamp' }>;
const COOLDOWN = 30;

/** A desk lamp shines while it has power and its pull-cord switch is on. The switch starts on. */
export const lampLit = (items: Body[], part: Body) => part.switchOn !== false && isPowered(items, part);

/**
 * A load that jerks the cord taut at `pull` m/s flips the lamp's switch. The rope stops the load in
 * the same step it goes taut, so the jerk is the load speed one tick before. The cord re-arms once slack.
 */
export function lampCord<E extends Thing>(realm: Realm<E>, entry: E, items: Body[], profile: Lamp) {
  const before = new Map<unknown, number>();
  const spent = new Set<unknown>();
  let tick = 0;
  let last = -COOLDOWN;
  return () => {
    tick++;
    for (const { rope, speed, taut } of realm.tugs(entry)) {
      const jerk = before.get(rope) ?? 0;
      before.set(rope, speed);
      if (!taut) {
        spent.delete(rope);
        continue;
      }
      if (spent.has(rope) || jerk < profile.pull || tick - last < COOLDOWN) continue;
      spent.add(rope);
      last = tick;
      entry.model.switchOn = entry.model.switchOn === false;
    }
    if (lampLit(items, entry.model)) markState(items, entry.model.id, 'on');
    else clearState(items, entry.model.id, 'on');
  };
}
