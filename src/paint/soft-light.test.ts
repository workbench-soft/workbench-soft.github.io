import { expect, it } from 'vitest';
import { blendChannels } from './engine/soft-light';

it('matches the W3C soft light sample that Safari rendered with green at 238', () => {
  const pixel = new Uint8ClampedArray([148, 212, 28, 255]);
  blendChannels(pixel, new Uint8ClampedArray([45, 221, 27, 255]), 1);
  expect([...pixel]).toEqual([108, 227, 8, 255]);
});

it('preserves transparent source pixels and applies opacity once over empty space', () => {
  const back = new Uint8ClampedArray([20, 10, 30, 50, 0, 0, 0, 0]);
  blendChannels(back, new Uint8ClampedArray([255, 255, 255, 0, 33, 88, 99, 200]), 0.6);
  expect([...back]).toEqual([20, 10, 30, 50, 33, 88, 99, 120]);
});

it('uses the cubic branch for a dark backdrop and accounts for both alphas', () => {
  const back = new Uint8ClampedArray([51, 51, 51, 170]);
  blendChannels(back, new Uint8ClampedArray([255, 255, 255, 170]), 0.75);
  expect([...back]).toEqual([117, 117, 117, 212]);
});

it('retains 40 percent of the backdrop when Color Burn at 60 percent produces black', () => {
  const back = new Uint8ClampedArray([37, 53, 71, 255, 255, 0, 200, 255]);
  blendChannels(back, new Uint8ClampedArray([36, 132, 72, 255, 0, 0, 0, 255]), 0.6, 'color-burn');
  expect([...back]).toEqual([15, 21, 28, 255, 255, 0, 80, 255]);
});

it('keeps translucent Color Dodge within one stored level of the W3C sample', () => {
  const back = new Uint8ClampedArray([74, 106, 142, 178]);
  blendChannels(back, new Uint8ClampedArray([39, 247, 57, 243]), 1, 'color-dodge');
  expect(back[3]).toBe(251);
  expect(Math.abs((back[1]! * back[3]!) / 255 - 244.2)).toBeLessThan(1);
});
