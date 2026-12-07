import { describe, expect, it } from 'vitest';
import { controlView, runCommandId, runFlight, runIdentity } from './run-outbox-test-support.ts';
import { transportOperation } from './run-outbox-command.ts';

describe('Durable Play and Pause receipts', () => {
  it('settles a committed Play restored paused without replaying it', () => {
    const flight = runFlight();
    flight.snapshot!.capabilities = ['play', 'pause'];
    flight.restore(flight.create({ t: 'play', restart: false }, runCommandId));
    const ack = { t: 'run-ack' as const, commandId: runCommandId, rev: 5, controlRev: 4, tick: 12 };
    expect(flight.accept(ack)).toBe(false);
    expect(flight.accept({ ...ack, runId: runIdentity })).toBe(true);
    flight.snapshot!.view = controlView({ controlRev: 4 });
    expect(flight.canSettle).toBe(false);
    flight.snapshot!.pose = flight.snapshot!.view;
    expect(flight.canSettle).toBe(true);
    expect(flight.replay).toBeUndefined();
  });
  it('binds Run again to a new run ID and exactly one design/control revision', () => {
    const flight = runFlight();
    flight.snapshot!.capabilities = ['play'];
    flight.snapshot!.view = controlView({ phase: 'victory' });
    const op = transportOperation({ t: 'play' }, flight.snapshot!.view);
    expect(op).toEqual({ t: 'play', restart: true });
    flight.restore(flight.create(op!, runCommandId));
    const ack = { t: 'run-ack' as const, commandId: runCommandId, rev: 6, controlRev: 4, tick: 0 };
    expect(flight.accept({ ...ack, runId: runIdentity })).toBe(false);
    expect(flight.accept({ ...ack, rev: 5, runId: crypto.randomUUID() })).toBe(false);
    expect(flight.accept({ ...ack, runId: crypto.randomUUID() })).toBe(true);
  });
  it('waits for the committed paused pose, not merely the acknowledgement', () => {
    const flight = runFlight();
    flight.snapshot!.capabilities = ['pause'];
    flight.restore(flight.create({ t: 'pause' }, runCommandId));
    expect(
      flight.accept({ t: 'run-ack', commandId: runCommandId, rev: 5, controlRev: 4, runId: runIdentity, tick: 13 }),
    ).toBe(true);
    flight.snapshot!.view = controlView({ controlRev: 4, tick: 13, phase: 'running' });
    flight.snapshot!.pose = flight.snapshot!.view;
    expect(flight.canSettle).toBe(false);
    flight.snapshot!.view = controlView({ controlRev: 4, tick: 13, phase: 'paused' });
    expect(flight.canSettle).toBe(true);
  });
});
