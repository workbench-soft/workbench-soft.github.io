import { afterEach, expect, it, vi } from 'vitest';
import { deliverInspection, clearInspection, type InspectionSubscription } from './machine-inspection-delivery.ts';
import { INSPECTION_BYTES, type InspectionFrame } from '../src/shared/machine-inspection-protocol.ts';

afterEach(() => vi.useRealTimers());
function packet(tick = 1): InspectionFrame {
  return {
    t: 'inspection',
    v: 1,
    requestId: crypto.randomUUID(),
    rev: 5,
    runControl: { controlRev: 1, tick, speed: 1, elapsedMs: 0, phase: 'paused' },
    observation: {
      id: 'ball',
      vx: 0,
      vy: 10,
      spin: 0,
      signal: null,
      truncated: false,
      contacts: Array.from({ length: 20 }, (_, i) => ({
        id: 'part-' + i + '-'.repeat(40),
        startTick: 1,
        endTick: 7200,
      })),
    },
  };
}
it('keeps every UTF-8 payload within 1536 bytes and tells the viewer when contacts were omitted', () => {
  vi.useFakeTimers();
  const sent: InspectionFrame[] = [],
    sub: InspectionSubscription = { requestId: crypto.randomUUID(), partId: 'ball', next: 0 };
  deliverInspection(sub, packet(), (value) => sent.push(value as InspectionFrame));
  expect(sent).toHaveLength(1);
  expect(new TextEncoder().encode(JSON.stringify(sent[0])).byteLength).toBeLessThanOrEqual(INSPECTION_BYTES);
  expect(sent[0].observation?.truncated).toBe(true);
  expect(sent[0].observation?.contacts.length).toBeLessThan(20);
});
it('sends the latest captured immutable packet at the deadline and cancels pending delivery on removal', async () => {
  vi.useFakeTimers();
  const send = vi.fn<(value: unknown) => void>(),
    sub: InspectionSubscription = { requestId: crypto.randomUUID(), partId: 'ball', next: 0 };
  deliverInspection(sub, packet(), send);
  deliverInspection(sub, packet(2), send);
  deliverInspection(sub, packet(3), send);
  await vi.advanceTimersByTimeAsync(249);
  expect(send).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ runControl: expect.objectContaining({ tick: 3 }) }));
  deliverInspection(sub, packet(4), send);
  clearInspection(sub);
  await vi.advanceTimersByTimeAsync(250);
  expect(send).toHaveBeenCalledTimes(2);
});
