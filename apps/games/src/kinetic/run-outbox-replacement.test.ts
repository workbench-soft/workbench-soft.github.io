import { IDBFactory } from 'fake-indexeddb';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixture, snapshot } from './run-outbox-controller-fixture.ts';
import { controlView, runCommandId, runFlight, runIdentity } from './run-outbox-test-support.ts';
import { openRunOutbox } from './run-outbox-storage.ts';
import { applyRunSnapshot, runClient } from './run-control-state.ts';
import type { EditorState } from './state.ts';
import type { RunAck } from '../shared/machine-run-control-command.ts';

const capabilities = ['step', 'speed', 'reset', 'level'];
const ack: RunAck = { t: 'run-ack', commandId: runCommandId, rev: 6, controlRev: 4, tick: 0 };
const replaced = controlView({ controlRev: 4, runId: undefined, tick: 0, elapsedMs: 0, phase: 'edit' });
afterEach(() => vi.useRealTimers());

describe('Durable replacement client outbox', () => {
  it('stages the exact mission replacement, restores it from IndexedDB and never rebases it', async () => {
    const flight = runFlight();
    flight.snapshot!.capabilities = capabilities;
    const entry = flight.create({ t: 'level', level: 0 }, runCommandId)!;
    expect(entry.command).toEqual({
      t: 'transport-command',
      v: 1,
      commandId: runCommandId,
      expectedRev: 5,
      expectedControlRev: 3,
      runId: runIdentity,
      op: { t: 'level', level: 0 },
    });
    const factory = new IDBFactory();
    const db = await openRunOutbox(factory);
    expect(await db.stage(entry)).toBe(true);
    db.close();
    const reopened = await openRunOutbox(factory);
    flight.restore(await reopened.read(entry.room, entry.actor));
    flight.snapshot = { rev: 9, view: replaced, capabilities: ['step', 'speed'] };
    expect(flight.replay).toBeUndefined();
    expect(flight.pending).toEqual(entry);
    flight.snapshot.capabilities = capabilities;
    expect(flight.replay).toEqual(entry.command);
    reopened.close();
  });

  it('requires the correct replacement receipt and an authoritative reset pose', () => {
    const flight = runFlight();
    flight.snapshot!.capabilities = capabilities;
    flight.restore(flight.create({ t: 'reset' }, runCommandId));
    expect(flight.accept({ ...ack, tick: 1 })).toBe(false);
    expect(flight.accept({ ...ack, runId: runIdentity })).toBe(false);
    expect(flight.accept({ ...ack, rev: 5 })).toBe(false);
    expect(flight.accept(ack)).toBe(true);
    flight.snapshot = { rev: 6, view: replaced, capabilities };
    expect(flight.canSettle).toBe(false);
    flight.snapshot.pose = replaced;
    expect(flight.canSettle).toBe(true);
  });

  it('blocks concurrent Step and Reset until the acknowledged replacement snapshot arrives', async () => {
    const { controller, storage, link } = fixture();
    await controller.load();
    controller.snapshot({ ...snapshot(), capabilities }, link);
    expect(controller.submit({ t: 'reset' }, runCommandId)).toBe(true);
    expect(controller.submit({ t: 'step', expectedTick: 12 })).toBe(false);
    await vi.waitFor(() => expect(link.send).toHaveBeenCalledOnce());
    controller.accept(ack);
    expect(storage.settle).not.toHaveBeenCalled();
    controller.snapshot({ rev: 6, view: replaced, capabilities, pose: replaced }, link);
    await vi.waitFor(() => expect(controller.blocked).toBe(false));
    expect(storage.settle).toHaveBeenCalledOnce();
    controller.disconnect();
  });

  it('negotiates replacement operations only with the supported transport version', () => {
    const s = { connected: true } as EditorState;
    const state = { runProtocol: 1, runCapabilities: ['step', 'speed'], runControl: controlView() };
    applyRunSnapshot(s, { ...state, transportProtocol: 2, transportCapabilities: ['reset', 'level'] });
    expect(runClient(s).capabilities).toEqual(['step', 'speed']);
    applyRunSnapshot(s, { ...state, transportProtocol: 1, transportCapabilities: ['reset', 'level', 'unknown'] });
    expect(runClient(s).capabilities).toEqual(capabilities);
    applyRunSnapshot(s, state);
    expect(runClient(s).capabilities).toEqual(['step', 'speed']);
  });
});
