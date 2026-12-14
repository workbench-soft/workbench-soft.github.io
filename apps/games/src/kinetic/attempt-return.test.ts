import { afterEach, describe, expect, it, vi } from 'vitest';
import { attemptReturn, cancelAttemptReturn } from './attempt-return.ts';
import type { EditorState } from './state.ts';

afterEach(() => vi.useRealTimers());

describe('Automatic return to editing', () => {
  it('resets a terminal attempt once and keeps its goal evidence until the next run', () => {
    vi.useFakeTimers();
    const s = { connected: true, phase: 'timeout', level: 0, goalProgress: [0] } as unknown as EditorState;
    const controls = { canControl: true, reset: vi.fn<() => void>() };
    attemptReturn(s, controls, true);
    attemptReturn(s, controls, true);
    vi.advanceTimersByTime(1400);
    expect(controls.reset).toHaveBeenCalledTimes(1);
    s.phase = 'edit';
    s.goalProgress = [];
    expect(attemptReturn(s, controls, true)?.progress).toEqual([0]);
    s.phase = 'running';
    expect(attemptReturn(s, controls, true)).toBeUndefined();
  });

  it('returns a proven stopped run, unlike a manual pause', () => {
    vi.useFakeTimers();
    const s = { connected: true, phase: 'paused', level: 0, goalProgress: [] } as unknown as EditorState;
    const controls = { canControl: true, reset: vi.fn<() => void>() };
    expect(attemptReturn(s, controls, true)).toBeUndefined();
    attemptReturn(s, controls, true, 'run-settled');
    vi.advanceTimersByTime(1400);
    expect(controls.reset).toHaveBeenCalledOnce();
    s.phase = 'edit';
    expect(attemptReturn(s, controls, true)?.reason).toBe('run-settled');
  });

  it('does not reset a win, manual pause, viewer or manually handled timeout', () => {
    vi.useFakeTimers();
    const s = { connected: true, phase: 'timeout', level: 0, goalProgress: [] } as unknown as EditorState;
    const controls = { canControl: true, reset: vi.fn<() => void>() };
    attemptReturn(s, controls, true);
    cancelAttemptReturn(s);
    vi.advanceTimersByTime(2000);
    s.phase = 'victory';
    attemptReturn(s, controls, true);
    s.phase = 'paused';
    attemptReturn(s, controls, true);
    s.phase = 'timeout';
    attemptReturn(s, controls, false);
    vi.advanceTimersByTime(2000);
    expect(controls.reset).not.toHaveBeenCalled();
  });
});
