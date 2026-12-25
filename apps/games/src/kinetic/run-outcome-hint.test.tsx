// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MissionGoalDisclosure } from '../components/kinetic/MissionGoalDisclosure.tsx';
import { openHint } from './run-outcome-context.ts';

const toggle = () => document.getElementById('toggle-objective')!;
const hint = () => document.querySelector<HTMLDetailsElement>('#mission-hint')!;
const goals = (
  <MissionGoalDisclosure title="Mission" progress="0 / 1">
    <details id="mission-hint">
      <summary>Hints</summary>
      <p>Hint text</p>
    </details>
  </MissionGoalDisclosure>
);

afterEach(() => {
  render(null, document.body);
  localStorage.removeItem('kinetic.goals-collapsed.v1');
});

describe('Hint on a collapsed mission', () => {
  beforeEach(() => {
    localStorage.setItem('kinetic.goals-collapsed.v1', 'true');
    render(goals, document.body);
  });

  it('stays hidden with the goals', () => {
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(hint().closest('[hidden]')).not.toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Hint opened from a collapsed mission', () => {
  beforeEach(async () => {
    localStorage.setItem('kinetic.goals-collapsed.v1', 'true');
    render(goals, document.body);
    await act(() => openHint());
    await vi.waitFor(() => {
      if (!hint().open) throw new Error('The hint did not open');
    });
  });

  it('expands the goals and focuses the native hint', () => {
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(hint().closest('[hidden]')).toBeNull();
    expect(document.activeElement).toBe(hint().querySelector('summary'));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Hint opened from expanded goals', () => {
  beforeEach(() => {
    render(goals, document.body);
    openHint();
  });

  it('opens and takes focus at once', () => {
    expect(hint().open).toBe(true);
    expect(document.activeElement).toBe(hint().querySelector('summary'));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
