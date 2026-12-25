import { expect, it } from 'vitest';
import { canvasKeyLocales } from './canvas-key-copy';
import { centerTarget, panIntoView, screenPoint, stepTarget } from './canvas-key-target';
import { paintLanguages } from './paint-language';

const size = { width: 100, height: 50 };
const stage = { left: 10, top: 20, right: 210, bottom: 120 };

it('steps 12 screen pixels, or one image pixel with Shift, and stays on the image', () => {
  expect(stepTarget({ x: 50, y: 20 }, { key: 'ArrowRight', shiftKey: false }, 2, size)).toEqual({ x: 56, y: 20 });
  expect(stepTarget({ x: 50, y: 20 }, { key: 'ArrowUp', shiftKey: true }, 2, size)).toEqual({ x: 50, y: 19 });
  expect(stepTarget({ x: 98, y: 20 }, { key: 'ArrowRight', shiftKey: false }, 2, size)).toEqual({ x: 99, y: 20 });
  expect(stepTarget({ x: 2, y: 20 }, { key: 'ArrowLeft', shiftKey: false }, 2, size)).toEqual({ x: 0, y: 20 });
});

it('starts in the middle of the visible part and lands inside its pixel', () => {
  expect(centerTarget(stage, stage, size)).toEqual({ x: 50, y: 25 });
  expect(centerTarget({ left: 300, top: 0, right: 400, bottom: 10 }, stage, size)).toEqual({ x: 99, y: 0 });
  const at = screenPoint({ x: 7, y: 9 }, stage, size);
  expect([Math.floor((at.x - stage.left) / 2), Math.floor((at.y - stage.top) / 2)]).toEqual([7, 9]);
});

it('pans only when the target leaves the view', () => {
  expect(panIntoView({ x: 100, y: 60 }, stage)).toBeNull();
  expect(panIntoView({ x: 205, y: 60 }, stage)).toEqual({ x: -95, y: 10 });
});

it('translates each message', () => {
  expect(Object.keys(canvasKeyLocales)).toEqual([...paintLanguages]);
  const { en, ...translated } = canvasKeyLocales;
  for (const copy of Object.values(translated))
    for (const key of Object.keys(en) as (keyof typeof en)[]) expect(copy[key]).not.toBe(en[key]);
});
