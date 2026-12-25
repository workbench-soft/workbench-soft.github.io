// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buttonNamed } from '../components/kinetic/dom-test-support.ts';
import type { EditorState } from './state.ts';
import { controls, outcomeEditor, outcomePage, outcomeStatus } from './run-outcome-ui-test-support.ts';
import { updateRunOutcome } from './run-outcome-ui.ts';

const failed = () => document.querySelector('[data-result="failed"]');
const announcement = () => document.getElementById('mission-attempt-announcement')?.textContent;
let s: EditorState;

beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(() => {
  render(null, document.getElementById('run-outcome-panel')!);
});

describe('Run outcome of a timed-out mission', () => {
  beforeEach(() => {
    document.body.innerHTML = outcomePage;
    s = outcomeEditor('timeout', 0);
    updateRunOutcome(s, controls);
  });

  it('labels the result and announces it', () => {
    expect(failed()?.textContent).toContain('Not solved yet');
    expect(announcement()).toBe('Not solved yet');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Run outcome once the next run starts', () => {
  beforeEach(() => {
    document.body.innerHTML = outcomePage;
    s = outcomeEditor('timeout', 0);
    updateRunOutcome(s, controls);
    s.phase = 'running';
    updateRunOutcome(s, controls);
  });

  it('clears the last result', () => {
    expect(failed()).toBeNull();
    expect(announcement()).toBe('');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Run outcome of a solved mission', () => {
  beforeEach(() => {
    document.body.innerHTML = outcomePage;
    s = outcomeEditor('running', 0);
    updateRunOutcome(s, controls);
    s.phase = 'victory';
    updateRunOutcome(s, controls);
  });

  it('announces the win', () => {
    expect(announcement()).toBe('Mission complete');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Run outcome after Fix the design', () => {
  beforeEach(() => {
    document.body.innerHTML = outcomePage;
    s = outcomeEditor('timeout');
    updateRunOutcome(s, controls);
    buttonNamed('Fix the design')!.click();
  });

  it('resets and returns keyboard focus to the canvas', () => {
    expect(controls.reset).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(s.board);
    expect(outcomeStatus()?.textContent).toContain('Back in edit mode');
    expect(controls.play).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
