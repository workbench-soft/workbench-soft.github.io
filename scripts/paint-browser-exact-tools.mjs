import { drag } from './paint-browser-move.mjs';
import { softRectCoverage, strokeCoverage } from './paint-browser-exact-coverage.mjs';
import { size } from './paint-browser-exact-expected.mjs';
import { blendPixel, erasePixel } from './paint-browser-exact-formulas.mjs';

export const a = { x: 15, y: 25 };
export const b = { x: 100, y: 75 };
const box = [
  { x: 30, y: 20 },
  { x: 90, y: 80 },
];
// Firefox and WebKit cut a pointer position to whole pixels. In 5 steps each point of the line is whole.
export const steps = 5;
export const color = '#d02050';
export const paint = [0xd0, 0x20, 0x50, 255];
const soft = softRectCoverage(...box, 8);

export async function use(page, tool, options) {
  await page.locator(`[data-tool="${tool}"]`).click();
  for (const [id, value] of Object.entries(options)) await page.locator('#' + id).fill(String(value));
}

async function select(page, feather) {
  await use(page, 'rectSelect', { selectionFeather: feather });
  await drag(page, ...box);
}

const at = (coverage, i) => coverage(i % size.width, Math.floor(i / size.width));
export const over = (coverage) => (pixel, i) => blendPixel(pixel, paint, 'source-over', at(coverage, i));
const erase = (coverage) => (pixel, i) => erasePixel(pixel, at(coverage, i));
export const scaled = (coverage, opacity) => (x, y) => coverage(x, y) * opacity;

const line = strokeCoverage(a, b, 14, 0.4);
const wide = strokeCoverage(a, b, 30);

/** One edit per entry on a layer of known pixels, with the result that its geometry calls for. */
export const calculatedTools = [
  {
    name: 'feathered brush at 60%',
    edge: 'hard',
    async run(page) {
      await use(page, 'brush', { size: 14, opacity: 60, brushFeather: 40, color });
      await drag(page, a, b, steps);
    },
    expected: over(scaled(line, 0.6)),
  },
  {
    name: 'eraser at 35%',
    edge: 'hard',
    async run(page) {
      await use(page, 'eraser', { size: 30, opacity: 35 });
      await drag(page, a, b, steps);
    },
    expected: erase(scaled(wide, 0.35)),
  },
  {
    name: 'brush at 70% in a soft selection',
    edge: 'soft',
    async run(page) {
      await select(page, 8);
      await use(page, 'brush', { size: 30, opacity: 70, brushFeather: 0, color });
      await drag(page, a, b, steps);
    },
    expected: over((x, y) => wide(x, y) * soft(x, y) * 0.7),
  },
  {
    name: 'fill at 55% in a soft selection',
    edge: 'soft',
    async run(page) {
      await select(page, 8);
      await use(page, 'fill', { opacity: 55, tolerance: 255, color });
      await drag(page, { x: 60, y: 50 }, { x: 60, y: 50 });
    },
    expected: over(scaled(soft, 0.55)),
  },
  {
    name: 'clear a soft selection',
    edge: 'soft',
    async run(page) {
      await select(page, 8);
      await page.locator('#clear').click();
    },
    expected: erase(soft),
  },
];
