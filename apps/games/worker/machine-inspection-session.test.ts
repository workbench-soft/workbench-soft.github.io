import { afterEach, describe, expect, it, vi } from 'vitest';
import * as observation from '../src/shared/machine-inspection.ts';
import { INSPECTION_RESERVE } from '../src/shared/machine-inspection-protocol.ts';
import { FRAME_PAYLOAD_BUDGET } from './machine-frame-sender.ts';
import { inspectionRoom } from './machine-inspection-fixture.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});
describe('private bounded inspection subscriptions', () => {
  it('does no observation work by default and shares reads while delivering only to each subscriber', async () => {
    vi.useFakeTimers();
    const r = await inspectionRoom(),
      read = vi.spyOn(observation, 'inspectPart');
    const attachment = vi.spyOn(r.viewer, 'serializeAttachment');
    r.inspection.restore(r.peers);
    expect(attachment).not.toHaveBeenCalled();
    r.inspection.capture(r.session, r.peers, true);
    expect(read).not.toHaveBeenCalled();
    expect(r.inspection.frameBudget).toBe(FRAME_PAYLOAD_BUDGET);
    await r.subscribe();
    await r.subscribe(r.other);
    expect(r.frames(r.viewer)).toHaveLength(1);
    expect(r.frames(r.other)).toHaveLength(1);
    expect(r.frames(r.editor)).toHaveLength(0);
    read.mockClear();
    r.inspection.capture(r.session, r.peers, true);
    expect(read).toHaveBeenCalledTimes(1);
    expect(r.inspection.frameBudget).toBe(FRAME_PAYLOAD_BUDGET - INSPECTION_RESERVE);
    await vi.advanceTimersByTimeAsync(250);
    expect(r.frames(r.viewer)).toHaveLength(2);
    expect(r.frames(r.other)).toHaveLength(2);
    await r.subscribe(r.viewer, null);
    await r.subscribe(r.other, null);
    expect(r.inspection.frameBudget).toBe(FRAME_PAYLOAD_BUDGET);
  });
  it('coalesces selection churn and cannot bypass 4 Hz by unsubscribing or replacing request IDs', async () => {
    vi.useFakeTimers();
    const r = await inspectionRoom();
    await r.subscribe();
    for (let i = 0; i < 8; i++) {
      await r.subscribe(r.viewer, null);
      await r.subscribe(r.viewer, 'missing');
      await vi.advanceTimersByTimeAsync(25);
    }
    const latest = crypto.randomUUID();
    await r.subscribe(r.viewer, 'ball', latest);
    expect(r.frames(r.viewer)).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(49);
    expect(r.frames(r.viewer)).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(r.frames(r.viewer)).toHaveLength(2);
    expect(r.frames(r.viewer)[1]).toMatchObject({ requestId: latest, observation: { id: 'ball' } });
    await r.subscribe(r.viewer, 'missing');
    r.inspection.remove(r.viewer);
    await vi.advanceTimersByTimeAsync(500);
    expect(r.frames(r.viewer)).toHaveLength(2);
  });
  it('returns an explicit empty observation for a missing object and removes disconnected subscribers', async () => {
    vi.useFakeTimers();
    const r = await inspectionRoom();
    await r.subscribe(r.viewer, 'missing');
    expect(r.frames(r.viewer)[0].observation).toBeNull();
    Object.assign(r.viewer, { readyState: 3 });
    r.inspection.capture(r.session, r.peers, true);
    expect(r.inspection.frameBudget).toBe(FRAME_PAYLOAD_BUDGET);
    await vi.advanceTimersByTimeAsync(1000);
    expect(r.frames(r.viewer)).toHaveLength(1);
  });
});
