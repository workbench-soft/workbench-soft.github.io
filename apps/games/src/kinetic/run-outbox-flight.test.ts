import { describe, expect, it } from 'vitest';
import { controlView, pendingRun, runFlight, stepReceipt } from './run-outbox-test-support.ts';

describe('Durable run operation recovery', () => {
  it('replays the immutable original after the run, revision and tick change', () => {
    const flight = runFlight(),
      pending = pendingRun();
    flight.restore(pending);
    flight.snapshot = {
      rev: 30,
      view: controlView({ controlRev: 40, runId: undefined, tick: 0, phase: 'edit' }),
      capabilities: ['step'],
    };
    expect(flight.replay).toEqual(pending.command);
    expect(flight.replay?.op).toEqual({ t: 'step', expectedTick: 12 });
    flight.snapshot.capabilities = [];
    expect(flight.replay).toBeUndefined();
    expect(flight.pending).toEqual(pending);
  });
  it('waits for the acknowledged paused pose as well as control and design coverage', () => {
    const flight = runFlight();
    flight.restore(pendingRun());
    expect(flight.accept(stepReceipt())).toBe(true);
    flight.snapshot!.view = controlView({ controlRev: 4, tick: 13 });
    expect(flight.canSettle).toBe(false);
    flight.snapshot!.pose = controlView({ controlRev: 3, tick: 14 });
    expect(flight.canSettle).toBe(false);
    flight.snapshot!.pose = controlView({ controlRev: 4, tick: 12 });
    expect(flight.canSettle).toBe(false);
    flight.snapshot!.pose = controlView({ controlRev: 4, tick: 13 });
    expect(flight.canSettle).toBe(true);
  });
  it('allows a newer authoritative transition to supersede a previous step pose', () => {
    const flight = runFlight();
    flight.restore(pendingRun());
    flight.accept(stepReceipt());
    flight.snapshot!.view = controlView({ controlRev: 5, runId: undefined, tick: 0, phase: 'edit' });
    expect(flight.canSettle).toBe(true);
  });
  it('requires the winning design revision and rejects impossible receipts', () => {
    const flight = runFlight();
    flight.restore(pendingRun());
    expect(flight.accept({ ...stepReceipt(), tick: 14 })).toBe(false);
    expect(flight.accept({ ...stepReceipt(), controlRev: 8 })).toBe(false);
    expect(flight.accept({ ...stepReceipt(), rev: 7 })).toBe(false);
    expect(flight.accept({ ...stepReceipt(), rev: 6 })).toBe(true);
    flight.snapshot!.view = controlView({ controlRev: 5 });
    expect(flight.canSettle).toBe(false);
    flight.snapshot!.rev = 6;
    expect(flight.canSettle).toBe(true);
  });
});
