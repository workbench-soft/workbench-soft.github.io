import { describe, expect, it, vi } from 'vitest';
import type { Incoming } from './protocol.ts';
import { receiveRoomMessage } from './connection-message.ts';
import { applyState } from './room-state.ts';
import { applyRunSnapshot, runClient } from './run-control-state.ts';
import { controlView } from './run-outbox-test-support.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { inspector } from './inspector.ts';
import { syncOutbox } from './outbox-ui.ts';
import { syncRunOutbox } from './run-outbox-ui.ts';

vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
vi.mock('./outbox-ui.ts', () => ({ syncOutbox: vi.fn<() => void>(), receiveEditResult: vi.fn<() => void>() }));
vi.mock('./run-outbox-ui.ts', () => ({ syncRunOutbox: vi.fn<() => void>(), receiveRunResult: vi.fn<() => void>() }));

// receiveRoomMessage MAY send on the socket (mode sync), so the fake socket accepts sends.
const socket = { send: vi.fn<(text: string) => void>() } as unknown as WebSocket;

describe('snapshot ordering before adoption', () => {
  it('ignores stale full and small snapshots before revisions, scene, capabilities or UI can change', () => {
    const s = selectionActionState();
    const current = controlView({ tick: 13, elapsedMs: 220 });
    applyRunSnapshot(s, { runProtocol: 1, runCapabilities: ['step', 'speed'], runControl: current });
    const original = { design: s.design, revision: s.revision, run: structuredClone(runClient(s)), phase: s.phase };
    for (const change of [{ controlRev: 2 }, { tick: 12 }, { elapsedMs: 219 }]) {
      const runControl = { ...current, ...change };
      const state: Extract<Incoming, { t: 'state' }> = {
        t: 'state',
        rev: 99,
        editProtocol: 1,
        editCapabilities: [],
        runProtocol: 1,
        runCapabilities: [],
        runControl,
        design: { parts: [], links: [] },
        live: [],
        running: true,
        phase: 'running',
        won: true,
        count: 7,
        level: 4,
        signals: ['uncommitted'],
      };
      receiveRoomMessage(s, state, socket);
      applyState(s, state);
      receiveRoomMessage(
        s,
        {
          t: 'run-state',
          rev: 5,
          runControl,
          switchRevision: 8,
          running: true,
          phase: 'running',
          won: true,
          progress: [1],
          signals: ['uncommitted'],
        },
        socket,
      );
      expect(s.design).toBe(original.design);
      expect(s.revision).toBe(original.revision);
      expect(s.phase).toBe(original.phase);
      expect(runClient(s)).toEqual(original.run);
    }
    expect(inspector).not.toHaveBeenCalled();
    expect(syncOutbox).not.toHaveBeenCalled();
    expect(syncRunOutbox).not.toHaveBeenCalled();
    expect(s.invalidate).not.toHaveBeenCalled();
  });
});
