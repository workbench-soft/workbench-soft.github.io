// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buttonNamed } from '../components/kinetic/dom-test-support.ts';
import type { EditorState } from './state.ts';
import { controls, outcomeEditor, outcomePage, outcomeStatus } from './run-outcome-ui-test-support.ts';
import { updateRunOutcome } from './run-outcome-ui.ts';

let s: EditorState;

beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(() => {
  render(null, document.getElementById('run-outcome-panel')!);
  vi.useRealTimers();
});

describe('Retry after a timed-out run', () => {
  beforeEach(() => {
    document.body.innerHTML = outcomePage;
    s = outcomeEditor('timeout');
    updateRunOutcome(s, controls);
    buttonNamed('Retry')!.click();
  });

  it('resets first and says so', () => {
    expect(controls.reset).toHaveBeenCalledTimes(1);
    expect(outcomeStatus()?.textContent).toBe('Resetting, then running again…');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Retry once the edit phase returns', () => {
  beforeEach(() => {
    document.body.innerHTML = outcomePage;
    s = outcomeEditor('timeout');
    updateRunOutcome(s, controls);
    buttonNamed('Retry')!.click();
    s.phase = 'edit';
    updateRunOutcome(s, controls);
    s.phase = 'running';
    updateRunOutcome(s, controls);
  });

  it('runs without a second tap and hides the status', () => {
    expect(controls.play).toHaveBeenCalledTimes(1);
    expect(outcomeStatus()?.hasAttribute('hidden')).toBe(true);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Retry that does not start within its limit', () => {
  beforeEach(() => {
    document.body.innerHTML = outcomePage;
    s = outcomeEditor('timeout');
    vi.useFakeTimers();
    updateRunOutcome(s, controls);
    buttonNamed('Retry')!.click();
    vi.advanceTimersByTime(10_000);
    vi.useRealTimers();
  });

  it('asks to run the machine again', () => {
    expect(outcomeStatus()?.textContent).toBe('The new run did not start. Run the machine again.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
