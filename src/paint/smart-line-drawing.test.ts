import { describe, expect, it } from 'vitest';
import { fastObjectMask } from './engine/smart-fast-selection';

const w = 320;
const h = 240;
type Box = [x: number, y: number, width: number, height: number];

function sheet(boxes: Box[], ink = [0, 0, 0, 255], paper = [255, 255, 255, 255]) {
  const rgba = new Uint8ClampedArray(w * h * 4);
  const fill = ([x, y, width, height]: Box, color: number[]) => {
    for (let row = y; row < y + height; row++)
      for (let column = x; column < x + width; column++) rgba.set(color, (row * w + column) * 4);
  };
  fill([0, 0, w, h], paper);
  for (const box of boxes) fill(box, ink);
  return { rgba, fill };
}

function selected(rgba: Uint8ClampedArray, x: number, y: number, boxes: Box[]) {
  const mask = fastObjectMask(rgba, w, h, x, y);
  return boxes.map(([left, top, width, height]) => Boolean(mask?.[(top + (height >> 1)) * w + left + (width >> 1)]));
}

describe('Fast selection of drawings with separate strokes', () => {
  // A long back with two low legs beside each other, as in a walking animal.
  const back: Box = [40, 60, 150, 6];
  const chest: Box = [40, 60, 6, 50];
  const legs: Box[] = [
    [60, 112, 60, 5],
    [60, 112, 5, 40],
    [135, 112, 50, 5],
    [180, 112, 5, 40],
  ];
  const neighbour: Box = [270, 60, 6, 90];

  it.each([
    ['black on white', [0, 0, 0, 255], [255, 255, 255, 255]],
    ['white on black', [255, 255, 255, 255], [0, 0, 0, 255]],
  ])('takes the whole animal from a click on a leg, %s', (_, ink, paper) => {
    const { rgba } = sheet([back, chest, ...legs, neighbour], ink, paper);
    expect(selected(rgba, 90, 114, [back, ...legs, neighbour])).toEqual([true, true, true, true, true, false]);
  });

  it('selects the ink where crossing strokes leave little paper around the click', () => {
    const cross: Box[] = [
      [60, 90, 120, 14],
      [110, 40, 14, 120],
    ];
    const { rgba } = sheet(cross);
    const mask = fastObjectMask(rgba, w, h, 117, 97)!;
    expect(mask[97 * w + 70]).toBe(255);
    expect(mask[50 * w + 117]).toBe(255);
    expect(mask[60 * w + 80]).toBe(0);
  });

  it('selects a thick letter from a click in its middle', () => {
    const bar: Box = [100, 60, 18, 100];
    expect(selected(sheet([bar]).rgba, 109, 110, [bar, [20, 20, 9, 9]])).toEqual([true, false]);
  });

  it('keeps the text when the click lands on the panel between its letters', () => {
    const { rgba, fill } = sheet([[60, 80, 200, 60]], [20, 30, 90, 255]);
    const letters: Box[] = [
      [100, 95, 5, 28],
      [114, 95, 5, 28],
      [128, 95, 5, 28],
      [142, 95, 5, 28],
    ];
    for (const letter of letters) fill(letter, [255, 255, 255, 255]);
    expect(selected(rgba, 109, 108, [...letters, [62, 82, 8, 8]])).toEqual([true, true, true, true, false]);
  });
});
