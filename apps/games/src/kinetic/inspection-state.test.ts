import { describe, expect, it, vi } from 'vitest';
import { inspectionState, acceptInspection, currentInspection } from './inspection-state.ts';
import { parseInspectionFrame } from './inspection-parse.ts';
import { runClient } from './run-control-state.ts';
import type { EditorState } from './state.ts';
import type { InspectionFrame } from '../shared/machine-inspection-protocol.ts';

const id = '10000000-0000-4000-8000-000000000001',
  runId = '20000000-0000-4000-8000-000000000001';
function fixture() {
  const s = {
    selected: 'ball',
    connected: true,
    revision: { rev: 2 },
    invalidate: vi.fn<() => void>(),
  } as unknown as EditorState;
  const frame: InspectionFrame = {
    t: 'inspection',
    v: 1,
    requestId: id,
    rev: 2,
    runControl: { runId, controlRev: 4, tick: 8, phase: 'paused', speed: 1, elapsedMs: 0 },
    observation: { id: 'ball', vx: 0, vy: 12, spin: 0, signal: null, contacts: [], truncated: false },
  };
  Object.assign(inspectionState(s), { enabled: true, supported: true, requestId: id, partId: 'ball' });
  runClient(s).view = frame.runControl;
  return { s, frame };
}
describe('Inspection identity and wire validation', () => {
  it('defers a new control epoch until the authoritative run view covers it', () => {
    const { s, frame } = fixture();
    const next = { ...frame, runControl: { ...frame.runControl, controlRev: 5, tick: 9 } };
    expect(acceptInspection(s, next)).toBe(true);
    expect(currentInspection(s)).toBeUndefined();
    runClient(s).view = next.runControl;
    expect(currentInspection(s)?.runControl.tick).toBe(9);
    expect(acceptInspection(s, frame)).toBe(false);
    s.selected = 'another';
    expect(currentInspection(s)).toBeUndefined();
    s.selected = 'ball';
    s.connected = false;
    expect(currentInspection(s)).toBeUndefined();
  });
  it('rejects prior subscriptions, backwards ticks and foreign run identities', () => {
    const { s, frame } = fixture();
    expect(acceptInspection(s, frame)).toBe(true);
    expect(acceptInspection(s, { ...frame, requestId: crypto.randomUUID() })).toBe(false);
    expect(acceptInspection(s, { ...frame, runControl: { ...frame.runControl, tick: 7 } })).toBe(false);
    expect(acceptInspection(s, { ...frame, runControl: { ...frame.runControl, runId: crypto.randomUUID() } })).toBe(
      false,
    );
    expect(currentInspection(s)).toEqual(frame);
  });
  it('rejects nonfinite motion, future contact ticks, oversized contacts and impossible timer progress', () => {
    const { frame } = fixture();
    expect(parseInspectionFrame(frame)).toEqual(frame);
    for (const change of [
      { vx: NaN },
      { spin: Infinity },
      { contacts: [{ id: 'other', startTick: 1, endTick: 9 }] },
      { contacts: Array.from({ length: 9 }, () => ({ id: 'other', startTick: 1, endTick: 2 })) },
      { timer: { durationTicks: 6, remainingTicks: 7 } },
    ])
      expect(parseInspectionFrame({ ...frame, observation: { ...frame.observation, ...change } })).toBeUndefined();
  });
});
