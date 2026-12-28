import { expect, it } from 'vitest';
import { softLight } from './engine/soft-light';

it('matches the W3C soft light sample that Safari rendered with green at 238', () => {
  const pixel = new Uint8ClampedArray([148, 212, 28, 255]);
  softLight(pixel, new Uint8ClampedArray([45, 221, 27, 255]), 1);
  expect([...pixel]).toEqual([108, 227, 8, 255]);
});

it('preserves transparent source pixels and applies opacity once over empty space', () => {
  const back = new Uint8ClampedArray([20, 10, 30, 50, 0, 0, 0, 0]);
  softLight(back, new Uint8ClampedArray([255, 255, 255, 0, 33, 88, 99, 200]), 0.6);
  expect([...back]).toEqual([20, 10, 30, 50, 33, 88, 99, 120]);
});

it('uses the cubic branch for a dark backdrop and accounts for both alphas', () => {
  const back = new Uint8ClampedArray([51, 51, 51, 170]);
  softLight(back, new Uint8ClampedArray([255, 255, 255, 170]), 0.75);
  expect([...back]).toEqual([117, 117, 117, 212]);
});
