import { describe, expect, it } from 'vitest';
import type { EditorState } from './state.ts';
import { parseRunView } from './run-control-parse.ts';
import { acceptRunFrame, applyRunSnapshot, applyRunView, runClient, runSnapshotFollows } from './run-control-state.ts';
import { controlView, runIdentity } from './run-outbox-test-support.ts';

describe('Authoritative simulation epochs', () => {
  it('rejects stale run, control and sequence frames before pose, progress or sound can change', () => {
    const s = { connected: true } as EditorState;
    applyRunSnapshot(s, { runProtocol: 1, runCapabilities: ['step'], runControl: controlView() });
    const frame = { runId: runIdentity, controlRev: 3, tick: 13, frame: 1, elapsedMs: 210 };
    expect(acceptRunFrame(s, { ...frame, controlRev: 2 })).toBe(false);
    expect(acceptRunFrame(s, { ...frame, runId: crypto.randomUUID() })).toBe(false);
    expect(acceptRunFrame(s, frame)).toBe(true);
    expect(acceptRunFrame(s, frame)).toBe(false);
    expect(acceptRunFrame(s, { ...frame, frame: 2, tick: 12 })).toBe(false);
    expect(acceptRunFrame(s, { ...frame, frame: 2, tick: 7201 })).toBe(false);
    expect(runClient(s).pose?.tick).toBe(13);
  });
  it('ignores connected cursor rewinds and malformed updates without losing accepted capabilities', () => {
    const s = { connected: true } as EditorState;
    const initial = { runProtocol: 1, runCapabilities: ['step', 'speed'], runControl: controlView() };
    applyRunSnapshot(s, initial);
    const before = structuredClone(runClient(s));
    for (const change of [
      { controlRev: 2 },
      { tick: 11 },
      { elapsedMs: 199 },
      { runId: crypto.randomUUID() },
      { speed: 4 },
    ]) {
      const runControl = { ...controlView(), ...change };
      expect(runSnapshotFollows(s, { ...initial, runControl })).toBe(false);
      expect(applyRunView(s, runControl, ['untrusted'], true)).toBe(false);
      expect(runClient(s)).toEqual(before);
    }
    expect(
      applyRunSnapshot(s, {
        ...initial,
        runControl: controlView({ controlRev: 4, tick: 0, elapsedMs: 0, phase: 'edit', runId: undefined }),
      }),
    ).toBe(true);
    expect(runClient(s).pose).toEqual({ controlRev: 4, tick: 0, runId: undefined });
  });
  it('accepts the durable recovery position on the first new connection snapshot', () => {
    const s = { connected: false } as EditorState;
    applyRunSnapshot(s, { runProtocol: 1, runCapabilities: ['step'], runControl: controlView({ tick: 400 }) });
    applyRunSnapshot(s, { runProtocol: 1, runCapabilities: ['step'], runControl: controlView({ tick: 120 }) });
    expect(runClient(s).pose?.tick).toBe(120);
    s.connected = true;
    expect(acceptRunFrame(s, { runId: runIdentity, controlRev: 3, tick: 121, frame: 1 })).toBe(true);
  });
  it('does not advertise malformed clocks or run identities', () => {
    for (const change of [{ speed: 4 }, { elapsedMs: NaN }, { controlRev: -1 }, { phase: 'unknown' }, { runId: 'x' }])
      expect(parseRunView({ ...controlView(), ...change })).toBeUndefined();
  });
});
