import { describe, expect, it } from 'vitest';
import { smartKeyboardTarget } from './engine/smart-keyboard';

const event = { key: 'ArrowRight', ctrlKey: false, metaKey: false, shiftKey: false, repeat: false };
const state = {
  tool: 'smart',
  canvas: true,
  busy: false,
  point: null,
  width: 100,
  height: 50,
  zoom: 2,
  view: { x: 0, y: 0 },
  viewport: { width: 300, height: 150 },
};

describe('Paint smart keyboard target', () => {
  it('starts at image center, uses screen-space steps and offers fine image-pixel steps', () => {
    expect(smartKeyboardTarget(event, state)?.point).toEqual({ x: 56, y: 25 });
    expect(smartKeyboardTarget({ ...event, shiftKey: true }, state)?.point).toEqual({ x: 51, y: 25 });
    expect(smartKeyboardTarget(event, { ...state, point: { x: 99, y: 49 } })?.point).toEqual({ x: 99, y: 49 });
  });

  it('reframes an offscreen arrow target without moving the view on Enter or repeating selection', () => {
    const outside = { ...state, view: { x: -100, y: -50 } };
    expect(smartKeyboardTarget(event, outside)).toEqual({
      point: { x: 56, y: 25 },
      select: false,
      announce: true,
      pan: { x: 38, y: 25 },
    });
    expect(smartKeyboardTarget({ ...event, key: 'Enter' }, outside)).toEqual({
      point: { x: 50, y: 25 },
      select: true,
      announce: false,
      pan: null,
    });
    expect(smartKeyboardTarget({ ...event, key: 'Enter', repeat: true }, outside)?.select).toBe(false);
  });

  it('leaves unrelated tools, focus, active gestures and modified commands to their owners', () => {
    for (const patch of [{ tool: 'brush' }, { canvas: false }, { busy: true }])
      expect(smartKeyboardTarget(event, { ...state, ...patch })).toBeNull();
    for (const patch of [{ key: 'Delete' }, { ctrlKey: true }, { metaKey: true }])
      expect(smartKeyboardTarget({ ...event, ...patch }, state)).toBeNull();
  });
});
