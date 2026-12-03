import { describe, expect, it } from 'vitest';
import { keyboardTransform } from '../../public/paint/modules/keyboard-transform.js';

describe('Paint keyboard transform geometry', () => {
  const bounds = { x: 10, y: 20, w: 40, h: 60 };
  it('moves one pixel or ten pixels with Shift', () => {
    expect(keyboardTransform(bounds, 'ArrowLeft').end).toEqual({ x: 9, y: 20 });
    expect(keyboardTransform(bounds, 'ArrowDown', true).end).toEqual({ x: 10, y: 30 });
  });
  it('selects the resize handle only for modified arrow input', () => {
    expect(keyboardTransform(bounds, 'ArrowRight', false, true).handle).toBe(3);
    expect(keyboardTransform(bounds, ']', false, true).handle).toBe(-1);
  });
  it('rotates in opposite directions around the same center', () => {
    const left = keyboardTransform(bounds, '[');
    const right = keyboardTransform(bounds, ']');
    expect(left.start).toEqual({ x: 40, y: 50 });
    expect(left.end.x).toBeCloseTo(right.end.x);
    expect(left.end.y + right.end.y).toBeCloseTo(100);
    expect(right.rotate).toBe(true);
  });
});
