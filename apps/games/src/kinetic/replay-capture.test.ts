import { afterEach, describe, expect, it, vi } from 'vitest';
import { captureReplay, receiveReplay, disconnectReplay } from './replay-capture.ts';
import { runClient } from './run-control-state.ts';
import { inspectionState } from './inspection-state.ts';
import type { EditorState } from './state.ts';

vi.mock('./inspection-local.ts', () => ({ hasLocalInspection: () => false, captureLocalReplay: vi.fn<() => void>() }));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
function fixture() {
  vi.stubGlobal('WebSocket', { OPEN: 1 });
  const sent: { requestId: string; t: string }[] = [];
  const socket = { readyState: 1, send: (raw: string) => sent.push(JSON.parse(raw)) } as unknown as WebSocket;
  const s = {
    socket,
    connected: true,
    phase: 'paused',
    revision: { rev: 2 },
    send: vi.fn<() => void>(),
  } as unknown as EditorState;
  Object.assign(runClient(s), { status: 'unsupported', view: { tick: 8, controlRev: 3 } });
  inspectionState(s).supported = true;
  return { s, socket, sent };
}
describe('Read-only replay capture lifecycle', () => {
  it('uses the exact revision and ignores another request or socket, including for a viewer', async () => {
    const { s, socket, sent } = fixture(),
      abort = new AbortController();
    s.member = { participantId: crypto.randomUUID(), role: 'viewer' };
    const task = captureReplay(s, abort.signal);
    expect(sent[0]).toMatchObject({ t: 'replay-request', expectedRev: 2, expectedControlRev: 3 });
    const message = { t: 'replay-result', v: 1, requestId: sent[0].requestId, document: { captured: true } };
    expect(receiveReplay(s, { ...message, requestId: crypto.randomUUID() }, socket)).toBe(false);
    expect(receiveReplay(s, message, {} as WebSocket)).toBe(false);
    expect(receiveReplay(s, message, socket)).toBe(true);
    expect(await task).toEqual({ captured: true });
    expect(s.send).not.toHaveBeenCalled();
    expect(receiveReplay(s, message, socket)).toBe(false);
  });
  it('settles cancellation, connection loss, server errors and timeouts without leaked requests', async () => {
    vi.useFakeTimers();
    const { s, socket, sent } = fixture(),
      abort = new AbortController();
    const cancelled = captureReplay(s, abort.signal).catch((error: unknown) => error);
    abort.abort();
    expect(await cancelled).toMatchObject({ message: expect.stringContaining('cancelled') });
    expect(vi.getTimerCount()).toBe(0);
    const lost = captureReplay(s, new AbortController().signal).catch((error: unknown) => error);
    disconnectReplay(s);
    expect(await lost).toMatchObject({ message: expect.stringContaining('Connection interrupted') });
    const denied = captureReplay(s, new AbortController().signal).catch((error: unknown) => error);
    receiveReplay(
      s,
      { t: 'inspection-error', v: 1, requestId: sent.at(-1)!.requestId, message: 'The simulation changed' },
      socket,
    );
    expect(await denied).toMatchObject({ message: 'The simulation changed' });
    const timed = captureReplay(s, new AbortController().signal).catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(8000);
    expect(await timed).toMatchObject({ message: expect.stringContaining('timed out') });
    expect(vi.getTimerCount()).toBe(0);
  });
  it('gives actionable readiness feedback without issuing a request', async () => {
    const { s, sent } = fixture();
    s.phase = 'running';
    await expect(captureReplay(s, new AbortController().signal)).rejects.toThrow('Pause');
    s.connected = false;
    await expect(captureReplay(s, new AbortController().signal)).rejects.toThrow('Reconnect');
    expect(sent).toEqual([]);
  });
});
