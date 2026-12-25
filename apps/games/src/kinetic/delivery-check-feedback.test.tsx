// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { updateRunOutcome } from './run-outcome-ui.ts';
import { controls, outcomeEditor, outcomePage } from './run-outcome-ui-test-support.ts';
import { rememberDeliveryChecks } from './delivery-check-state.ts';

const check = { index: 0, kind: 'ramp' as const, contacted: 1, required: 2, receiver: true };
const outcome = () => document.querySelector('.run-outcome')?.textContent;
let s: EditorState;

beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(() => {
  render(null, document.getElementById('run-outcome-panel')!);
  vi.useRealTimers();
});

describe('Delivery feedback for a receiver hit with a missing ramp contact', () => {
  beforeEach(() => {
    document.body.innerHTML = outcomePage;
    s = outcomeEditor('timeout', -165, { localSend: () => true });
    rememberDeliveryChecks(s, [check]);
    updateRunOutcome(s, controls);
  });

  it('explains what is missing', () => {
    expect(outcome()).toContain('1/2');
    expect(outcome()).toContain('Inside receiver');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Delivery feedback after the reset', () => {
  beforeEach(() => {
    document.body.innerHTML = outcomePage;
    s = outcomeEditor('timeout', -165, { localSend: () => true });
    vi.useFakeTimers();
    rememberDeliveryChecks(s, [check]);
    updateRunOutcome(s, controls);
    vi.advanceTimersByTime(1400);
    vi.useRealTimers();
    s.phase = 'edit';
    rememberDeliveryChecks(s);
    updateRunOutcome(s, controls);
  });

  it('keeps the reason', () => {
    expect(outcome()).toContain('1/2');
    expect(outcome()).toContain('Inside receiver');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Delivery feedback once the next run starts', () => {
  beforeEach(() => {
    document.body.innerHTML = outcomePage;
    s = outcomeEditor('timeout', -165, { localSend: () => true });
    rememberDeliveryChecks(s, [check]);
    updateRunOutcome(s, controls);
    s.phase = 'running';
    updateRunOutcome(s, controls);
  });

  it('leaves the page', () => {
    expect(document.querySelector('.run-outcome')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
