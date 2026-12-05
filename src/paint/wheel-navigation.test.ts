import { describe, expect, it } from 'vitest';
import { planWheelNavigation } from './engine/wheel-navigation';

const event = { deltaMode: 0, deltaX: 0, deltaY: -10, ctrlKey: false, metaKey: false, shiftKey: false };
const options = { viewportHeight: 500, mode: 'zoom', zoom: 2 };
const state = { lastAt: -Infinity, axis: 'zoom' as const };
describe('Paint wheel navigation policy', () => {
  it('holds the initial axis for a continuous gesture and resets after the hysteresis interval', () => {
    const first = planWheelNavigation(event, 0, state, options);
    const next = planWheelNavigation({ ...event, deltaX: 30 }, 100, first.state, options);
    expect(next.action.kind).toBe('zoom');
    const reset = planWheelNavigation({ ...event, deltaX: 30 }, 281, next.state, options);
    expect(reset.action).toEqual({ kind: 'pan', x: -30, y: 10 });
  });
  it('normalizes line/page deltas and maps Shift scrolling to the horizontal axis', () => {
    expect(planWheelNavigation({ ...event, deltaMode: 1, shiftKey: true }, 0, state, options).action).toEqual({
      kind: 'pan',
      x: 160,
      y: -0,
    });
    expect(
      planWheelNavigation({ ...event, deltaMode: 2, deltaY: 1 }, 0, state, { ...options, mode: 'pan' }).action,
    ).toEqual({ kind: 'pan', x: -0, y: -500 });
  });
  it('uses bounded modifier zoom even when pan mode or a horizontal gesture is active', () => {
    const result = planWheelNavigation(
      { ...event, deltaY: -10000, ctrlKey: true },
      100,
      { lastAt: 0, axis: 'pan' },
      { ...options, mode: 'pan' },
    );
    expect(result.action).toEqual({ kind: 'zoom', zoom: 2 * Math.exp(240 * 0.004) });
  });
});
