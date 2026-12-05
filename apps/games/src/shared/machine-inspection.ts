import { PARTS, type Body } from './machine.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { physicsTraces } from './machine-physics-trace-state.ts';
import { inspectTimer } from './machine-signal-inspection.ts';

export type ContactObservation = { id: string; startTick: number; endTick: number };
export type PartObservation = {
  id: string;
  vx: number;
  vy: number;
  spin: number;
  signal: boolean | null;
  switchOn?: boolean;
  timer?: { durationTicks: number; remainingTicks: number | null };
  contacts: ContactObservation[];
  truncated: boolean;
};
export const INSPECTION_CONTACT_LIMIT = 8;
export function inspectPart(live: Body[], id: string): PartObservation | undefined {
  const part = live.find((item) => item.id === id);
  if (!part || ![part.x, part.y, part.a, part.vx, part.vy, part.spin].every(Number.isFinite)) return;
  const spec = PARTS[part.kind],
    trace = physicsTraces.get(live);
  const contacts: ContactObservation[] = [];
  const seen = new Set<string>();
  for (let i = (trace?.events.length ?? 0) - 1; i >= 0 && contacts.length <= INSPECTION_CONTACT_LIMIT; i--) {
    const event = trace!.events[i];
    if (event.type !== 'contact' || event.sourceId !== id || seen.has(event.targetId)) continue;
    seen.add(event.targetId);
    contacts.push({ id: event.targetId, startTick: event.tick, endTick: trace!.endTicks[i] });
  }
  return {
    id,
    vx: part.vx,
    vy: part.vy,
    spin: part.spin,
    signal: spec.signal ? hasSignal(live, id) : null,
    ...(spec.signal === 'manual' ? { switchOn: !!part.switchOn } : {}),
    ...(spec.signal === 'timer' ? { timer: inspectTimer(live, id, part.delayTicks ?? spec.timerTicks ?? 21) } : {}),
    contacts: contacts.slice(0, INSPECTION_CONTACT_LIMIT),
    truncated: !!trace?.truncated || contacts.length > INSPECTION_CONTACT_LIMIT,
  };
}
