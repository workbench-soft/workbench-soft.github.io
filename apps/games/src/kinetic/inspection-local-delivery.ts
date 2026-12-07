import type { LocalSimulationContext } from './local-simulation-context.ts';
import type { InspectionFrame } from '../shared/machine-inspection-protocol.ts';
import { INSPECTION_INTERVAL_MS } from '../shared/machine-inspection-protocol.ts';
import { acceptInspection } from './inspection-state.ts';

export type LocalInspection = {
  context: LocalSimulationContext;
  next: number;
  pending?: InspectionFrame;
  timer?: ReturnType<typeof setTimeout>;
};
export function deliverLocalInspection(entry: LocalInspection, frame: InspectionFrame) {
  entry.pending = frame;
  const flush = () => {
    entry.timer = undefined;
    const pending = entry.pending;
    entry.pending = undefined;
    if (!pending) return;
    entry.next = Date.now() + INSPECTION_INTERVAL_MS;
    acceptInspection(entry.context.state, pending);
  };
  if (entry.timer !== undefined) return;
  const wait = entry.next - Date.now();
  if (wait > 0) entry.timer = setTimeout(flush, wait);
  else flush();
}
