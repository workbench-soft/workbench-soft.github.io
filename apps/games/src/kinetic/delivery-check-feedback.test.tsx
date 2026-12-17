// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { updateRunOutcome } from './run-outcome-ui.ts';
import { rememberDeliveryChecks } from './delivery-check-state.ts';
import { deliveryCheckText } from './delivery-check-copy.ts';

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<div id="run-outcome-panel"></div><div id="mission-attempt-mount"></div>';
});

afterEach(() => {
  render(null, document.getElementById('run-outcome-panel')!);
  vi.useRealTimers();
});

describe('Delivery feedback', () => {
  const check = { index: 0, kind: 'ramp' as const, contacted: 1, required: 2, receiver: true };

  it('reports actual distinct contacts and receiver status in both supported examples', () => {
    expect(deliveryCheckText(check, 'en')).toContain('1/2 touched · Inside receiver');
    expect(deliveryCheckText({ ...check, contacted: 2, receiver: false }, 'en')).toContain(
      '2/2 touched · Outside receiver',
    );
    expect(deliveryCheckText(check, 'ru')).toContain('контакты 1/2 · В приёмнике');
  });

  it('explains a receiver hit with a missing ramp contact and preserves the reason after reset', () => {
    const s = {
      connected: true,
      phase: 'timeout',
      level: -165,
      goalProgress: [],
      localSend: () => undefined,
    } as unknown as EditorState;
    const controls = { canControl: true, reset: vi.fn<() => void>(), play: vi.fn<() => void>() };
    rememberDeliveryChecks(s, [check]);
    updateRunOutcome(s, controls);
    expect(document.querySelector('.run-outcome')?.textContent).toContain('1/2');
    expect(document.querySelector('.run-outcome')?.textContent).toContain('Inside receiver');
    vi.advanceTimersByTime(1400);
    s.phase = 'edit';
    rememberDeliveryChecks(s);
    updateRunOutcome(s, controls);
    expect(document.querySelector('.run-outcome')?.textContent).toContain('1/2');
    expect(document.querySelector('.run-outcome')?.textContent).toContain('Inside receiver');
    s.phase = 'running';
    updateRunOutcome(s, controls);
    expect(document.querySelector('.run-outcome')).toBeNull();
  });
});
