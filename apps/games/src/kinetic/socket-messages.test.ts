import { describe, expect, it, vi } from 'vitest';
import { socketMessages } from './socket-messages.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { applyRunSnapshot, runClient } from './run-control-state.ts';
import { controlView, runIdentity } from './run-outbox-test-support.ts';
import type { watchSocket } from './socket-liveness.ts';

vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
vi.mock('./outbox-ui.ts', () => ({ syncOutbox: vi.fn<() => void>(), receiveEditResult: vi.fn<() => void>() }));
vi.mock('./run-outbox-ui.ts', () => ({ syncRunOutbox: vi.fn<() => void>(), receiveRunResult: vi.fn<() => void>() }));

const liveness = () =>
  ({
    welcome: vi.fn<() => void>(),
    pong: vi.fn<() => void>(),
    synchronized: vi.fn<() => void>(),
  }) as unknown as ReturnType<typeof watchSocket>;
const socket = () => ({ readyState: 1, send: vi.fn<(text: string) => void>() }) as unknown as WebSocket;
const data = (value: object) => ({ data: JSON.stringify(value) });

describe('Kinetic socket replacement (PRG-S02)', () => {
  it('ignores every late message from a replaced socket after reconnect', () => {
    const s = selectionActionState();
    s.connected = true;
    applyRunSnapshot(s, { runProtocol: 1, runCapabilities: ['step'], runControl: controlView() });
    const old = socket();
    s.socket = old;
    const onOld = socketMessages(s, old, liveness(), () => true);
    onOld(data({ t: 'welcome', id: 'old-peer', frameAck: true }));
    s.socket = socket();
    s.invalidate = vi.fn<() => void>();
    const before = { design: structuredClone(s.design), revision: s.revision, run: structuredClone(runClient(s)) };
    onOld(data({ t: 'state', rev: 99, editProtocol: 1, design: { parts: [], links: [] }, live: [], level: 3 }));
    onOld(data({ t: 'frame', live: [], runId: runIdentity, controlRev: 3, tick: 14, frame: 1 }));
    onOld(data({ t: 'edit-ack', commandId: crypto.randomUUID(), rev: 100 }));
    expect({ design: s.design, revision: s.revision, run: runClient(s) }).toEqual(before);
    expect(s.own).toBe('old-peer');
    expect(s.invalidate).not.toHaveBeenCalled();
  });

  it('acts on nothing before the welcome of its own socket', () => {
    const s = selectionActionState();
    s.invalidate = vi.fn<() => void>();
    const current = socket();
    s.socket = current;
    const watch = liveness();
    const onMessage = socketMessages(s, current, watch, () => false);
    onMessage(data({ t: 'welcome', id: 'spoofed' }));
    onMessage(data({ t: 'frame', live: [], frame: 1 }));
    expect(s.own).not.toBe('spoofed');
    expect(watch.welcome).not.toHaveBeenCalled();
    expect(s.invalidate).not.toHaveBeenCalled();
  });
});
