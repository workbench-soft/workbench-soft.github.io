import type { Body } from './machine.ts';
import type { MachineSoundImpact } from './machine-sound-types.ts';

export const MAX_SOUND_IMPACTS = 3;
const pending = new WeakMap<Body[], MachineSoundImpact[]>();

export function recordSoundImpact(items: Body[], impact: MachineSoundImpact) {
  const queue = pending.get(items) ?? [];
  const previous = queue.findIndex(({ id }) => id === impact.id);
  if (previous >= 0 && queue[previous].level >= impact.level) return;
  if (previous >= 0) queue.splice(previous, 1);
  queue.push({ ...impact, level: Math.round(impact.level * 100) / 100 });
  queue.sort((a, b) => b.level - a.level || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  queue.length = Math.min(queue.length, MAX_SOUND_IMPACTS);
  pending.set(items, queue);
}

export function drainSoundImpacts(items: Body[]) {
  const impacts = pending.get(items) ?? [];
  pending.delete(items);
  return impacts;
}
