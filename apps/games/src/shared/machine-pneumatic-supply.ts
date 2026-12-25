import type { Body, Link } from './machine.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';
import { pneumaticNetwork } from './machine-pneumatic-network.ts';
import { activeSignals } from './machine-signal-graph.ts';

/** Pressure at every air part this tick, in kPa. Hoses under pressure leave evidence. */
export function airSupply(items: Body[], links: Link[]) {
  const hoses = links.filter((link) => link.type === 'hose');
  const evaluate = pneumaticNetwork(items, hoses);
  return () => {
    const pressures = evaluate(new Set(activeSignals(items)));
    for (const hose of hoses) {
      if ((pressures.get(hose.from) ?? 0) > 0) recordPhysicsEvent(items, 'pneumatic-pressure', hose.from, hose.to);
    }
    return pressures;
  };
}

/** Newtons along the piston: a damped spring pulls a vented piston back, never harder than `limit`. */
export const springReturn = (limit: number, travel: number, speed: number) =>
  Math.max(-limit, Math.min(limit, -travel * 25 - speed * 8));
