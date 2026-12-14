// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { openHint, updateRunOutcome } from './run-outcome-ui.ts';

function editor(phase: EditorState['phase']) {
  const board = document.createElement('canvas');
  board.tabIndex = 0;
  document.body.append(board);
  return { connected: true, phase, level: -1, goalProgress: [], board } as unknown as EditorState;
}

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<div id="run-outcome-panel"></div><output id="mission-attempt-announcement"></output>';
});
afterEach(() => {
  render(null, document.getElementById('run-outcome-panel')!);
  vi.useRealTimers();
});

describe('Run outcome controls', () => {
  it('labels a timed-out mission and announces the next result from the run phase', () => {
    const s = editor('timeout');
    s.level = 0;
    const controls = { canControl: true, reset: vi.fn<() => void>(), play: vi.fn<() => void>() };
    const announcement = document.getElementById('mission-attempt-announcement');

    updateRunOutcome(s, controls);
    expect(document.querySelector('[data-result="failed"]')?.textContent).toContain('Not solved yet');
    expect(announcement?.textContent).toBe('Not solved yet');
    s.phase = 'running';
    updateRunOutcome(s, controls);
    expect(document.querySelector('[data-result="failed"]')).toBeNull();
    expect(announcement?.textContent).toBe('');
    s.phase = 'victory';
    updateRunOutcome(s, controls);
    expect(announcement?.textContent).toBe('Mission complete');
  });

  it('Retry resets, then runs once the edit phase returns, without a second tap', () => {
    const s = editor('timeout');
    const controls = { canControl: true, reset: vi.fn<() => void>(), play: vi.fn<() => void>() };
    updateRunOutcome(s, controls);
    const retry = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Retry')!;
    retry.click();
    expect(controls.reset).toHaveBeenCalledTimes(1);
    expect(document.querySelector('.run-outcome-status')?.textContent).toBe('Resetting, then running again…');
    s.phase = 'edit';
    updateRunOutcome(s, controls);
    expect(controls.play).toHaveBeenCalledTimes(1);
    s.phase = 'running';
    updateRunOutcome(s, controls);
    expect(document.querySelector('.run-outcome-status')?.hasAttribute('hidden')).toBe(true);
  });

  it('reports a retry that does not start within its limit', () => {
    const s = editor('timeout');
    const controls = { canControl: true, reset: vi.fn<() => void>(), play: vi.fn<() => void>() };
    updateRunOutcome(s, controls);
    [...document.querySelectorAll('button')].find((b) => b.textContent === 'Retry')!.click();
    vi.advanceTimersByTime(10_000);
    expect(document.querySelector('.run-outcome-status')?.textContent).toBe(
      'The new run did not start. Run the machine again.',
    );
  });

  it('Fix resets and returns keyboard focus to the canvas', () => {
    const s = editor('timeout');
    const controls = { canControl: true, reset: vi.fn<() => void>(), play: vi.fn<() => void>() };
    updateRunOutcome(s, controls);
    [...document.querySelectorAll('button')].find((b) => b.textContent === 'Fix the design')!.click();
    expect(controls.reset).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(s.board);
    expect(document.querySelector('.run-outcome-status')?.textContent).toContain('Back in edit mode');
    expect(controls.play).not.toHaveBeenCalled();
  });

  it('Hint opens the mission hint disclosure and focuses it', () => {
    document.body.insertAdjacentHTML('beforeend', '<details id="mission-hint"><summary>Hints</summary></details>');
    openHint();
    const hint = document.getElementById('mission-hint') as HTMLDetailsElement;
    expect(hint.open).toBe(true);
    expect(document.activeElement).toBe(hint.querySelector('summary'));
  });
});
