import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { InspectionFrame } from '../src/shared/machine-inspection-protocol.ts';
import { emptyRunWatch, recordRun, runState, runView, type RunWatch } from './kinetic-run-observer.ts';

import { traceMutationPackets } from './kinetic-trace-outbound.ts';

export type TracePacket = { t: string; requestId?: string; partId?: string | null; [key: string]: unknown };
export type TraceWatch = RunWatch & {
  sent: TracePacket[];
  received: { at: number; bytes: number; value: TracePacket }[];
  progress?: unknown;
};
export const emptyTraceWatch = (): TraceWatch => ({ ...emptyRunWatch(), sent: [], received: [] });
export function recordTrace(watch: TraceWatch, direction: 'sent' | 'received', payload: string | Buffer) {
  recordRun(watch, direction, payload);
  const value = JSON.parse(String(payload)) as TracePacket;
  if (direction === 'sent') watch.sent.push(value);
  else {
    watch.received.push({ at: performance.now(), bytes: Buffer.byteLength(payload), value });
    if (['state', 'run-state', 'frame'].includes(value.t) && value.progress !== undefined)
      watch.progress = value.progress;
  }
}
export function watchTrace(page: Page) {
  const watch = emptyTraceWatch();
  page.on('websocket', (socket) => {
    socket.on('framesent', ({ payload }) => recordTrace(watch, 'sent', payload));
    socket.on('framereceived', ({ payload }) => recordTrace(watch, 'received', payload));
  });
  return watch;
}
export const inspectionPackets = (watch: TraceWatch) =>
  watch.received.filter((packet) => packet.value.t === 'inspection');
export const lastInspection = (watch: TraceWatch) =>
  inspectionPackets(watch).at(-1)?.value as InspectionFrame | undefined;
export const privatePackets = (watch: TraceWatch) =>
  watch.received.filter((packet) => ['inspection', 'replay-result', 'inspection-error'].includes(packet.value.t));
export function traceStamp(watches: TraceWatch[]) {
  return watches.map((watch) => ({
    revision: runState(watch).rev,
    design: runState(watch).design,
    history: runState(watch).history,
    completed: runState(watch).roomCompleted,
    progress: watch.progress,
    view: runView(watch),
    sent: traceMutationPackets(watch.sent),
  }));
}
export const traceProgress = (page: Page) =>
  page.evaluate(() =>
    Object.fromEntries(
      Object.keys(localStorage)
        .filter((key) => /kinetic.*(?:completed|progress)/.test(key))
        .map((key) => [key, localStorage.getItem(key)]),
    ),
  );
export function traceUnchanged(watches: TraceWatch[], before: ReturnType<typeof traceStamp>) {
  assert.deepEqual(
    traceStamp(watches),
    before,
    'Read-only replay preserves every peer design, history, clock and progress',
  );
}
