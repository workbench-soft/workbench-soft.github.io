import type { Body } from './machine.ts';

type Clock = { tick: number; pending: ReadonlyMap<string, number> };
const clocks = new WeakMap<Body[], () => Clock>();
export const registerSignalInspection = (live: Body[], read: () => Clock) => clocks.set(live, read);
export function inspectTimer(live: Body[], id: string, durationTicks: number) {
  const clock = clocks.get(live)?.(),
    due = clock?.pending.get(id);
  return { durationTicks, remainingTicks: due === undefined ? null : Math.max(0, due - clock!.tick) };
}
