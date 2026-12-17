// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MissionGoalDisclosure } from '../components/kinetic/MissionGoalDisclosure.tsx';
import { openHint } from './run-outcome-context.ts';

afterEach(() => {
  render(null, document.body);
  localStorage.removeItem('kinetic.goals-collapsed.v1');
  vi.useRealTimers();
});

describe('Hint on a collapsed mission', () => {
  it('expands goals and focuses the native hint only when it is visible', () => {
    vi.useFakeTimers();
    localStorage.setItem('kinetic.goals-collapsed.v1', 'true');
    render(
      <MissionGoalDisclosure title="Mission" progress="0 / 1">
        <details id="mission-hint">
          <summary>Hints</summary>
          <p>Hint text</p>
        </details>
      </MissionGoalDisclosure>,
      document.body,
    );
    const toggle = document.getElementById('toggle-objective')!;
    const hint = document.getElementById('mission-hint') as HTMLDetailsElement;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(hint.closest('[hidden]')).not.toBeNull();
    act(() => {
      openHint();
    });
    vi.advanceTimersByTime(32);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(hint.closest('[hidden]')).toBeNull();
    expect(hint.open).toBe(true);
    expect(document.activeElement).toBe(hint.querySelector('summary'));
  });
});
