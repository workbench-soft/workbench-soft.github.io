import { describe, expect, it } from 'vitest';
import { localInpaint } from './inpaint.js';

const width = 96;
const height = 72;
const size = 12;
const hole = { x: 24, y: 30 };
const at = (x: number, y: number) => (y * width + x) * 4;
const inHole = (x: number, y: number, dx = 0, grow = 0) =>
  x >= hole.x + dx - grow && x < hole.x + dx + size + grow && y >= hole.y - grow && y < hole.y + size + grow;

/** Rough skin that gets lighter to the right, the same on each run. */
function skin() {
  const data = new Uint8ClampedArray(width * height * 4);
  let seed = 11;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const value = 150 + ((i / 4) % width) / 4 + (seed % 21) - 10;
    data.set([value, value - 30, value - 50, 255], i);
  }
  return data;
}

function repair(picture: Uint8ClampedArray) {
  const damaged = picture.slice();
  const mask = new Uint8ClampedArray(picture.length);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (!inHole(x, y)) continue;
      damaged.set([255, 0, 255, 255], at(x, y));
      mask[at(x, y) + 3] = 255;
    }
  return localInpaint(width, height, damaged, mask, true, 'auto');
}

function compare(repaired: Uint8ClampedArray, picture: Uint8ClampedArray) {
  let furthest = 0;
  let detail = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = at(x, y);
      if (!inHole(x, y)) {
        expect(repaired.slice(i, i + 4)).toEqual(picture.slice(i, i + 4));
        continue;
      }
      furthest = Math.max(furthest, Math.abs(repaired[i] - picture[i]));
      detail += Math.abs(repaired[i] - repaired[i + 4]) / size ** 2;
    }
  return { furthest, detail };
}

describe('Texture repair donor', () => {
  it('does not copy an object whose surroundings match the hole', () => {
    const picture = skin();
    const shift = 30;
    // The ring at the right is close to the ring of the hole, with teeth inside it.
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        if (inHole(x, y, shift, 4))
          picture.set(
            picture.slice(at(x - shift, y), at(x - shift, y) + 3).map((v) => v + ((x + y) % 3) * 3),
            at(x, y),
          );
        if (inHole(x, y, shift, -2)) picture.set([250, 245, 240, 255], at(x, y));
      }
    const { furthest, detail } = compare(repair(picture), picture);
    expect(furthest).toBeLessThan(40);
    expect(detail).toBeGreaterThan(3);
  });

  it.each([
    [3, 24],
    [4, 6],
    [8, 16],
    [16, 10],
  ])('restores stripes of %i px in a %i px hole exactly', (period, side) => {
    const picture = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < picture.length; i += 4)
      picture.set(((i / 4) % width) % period < period / 2 ? [30, 30, 30, 255] : [220, 220, 220, 255], i);
    const mask = new Uint8ClampedArray(picture.length);
    const damaged = picture.slice();
    for (let y = 20; y < 20 + side; y++)
      for (let x = 30; x < 30 + side; x++) {
        damaged.set([255, 0, 0, 255], at(x, y));
        mask[at(x, y) + 3] = 255;
      }
    expect(localInpaint(width, height, damaged, mask, true, 'auto')).toEqual(picture);
  });

  it('keeps the texture of a rough surface', () => {
    const picture = skin();
    for (let i = 0; i < picture.length; i += 4)
      for (let k = 0; k < 3; k++) picture[i + k] = 128 + (picture[i + k] - 128) * 3;
    expect(compare(repair(picture), picture).detail).toBeGreaterThan(10);
  });
});
