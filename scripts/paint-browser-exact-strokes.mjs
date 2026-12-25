import { drag } from './paint-browser-move.mjs';
import { strokeCoverage } from './paint-browser-exact-coverage.mjs';
import { size } from './paint-browser-exact-expected.mjs';
import { blendPixel } from './paint-browser-exact-formulas.mjs';
import { a, b, color, over, scaled, steps, use } from './paint-browser-exact-tools.mjs';

const clear = [0, 0, 0, 0];

function pencil(chosen, width) {
  const line = (wider = 0, right = 0) => {
    const [from, to] = [a, b].map(({ x, y }) => ({ x: x + right, y }));
    return strokeCoverage(from, to, width + wider);
  };
  return {
    name: `${chosen} px pencil at 80%`,
    edge: 'hard',
    async run(page) {
      await use(page, 'pencil', { size: chosen, opacity: 80, color });
      await drag(page, a, b, steps);
    },
    expected: over(scaled(line(), 0.8)),
    wrong: {
      'an opacity 3 points off': over(scaled(line(), 0.77)),
      'a line 1 px wider': over(scaled(line(1), 0.8)),
      'a line 1 px to the right': over(scaled(line(0, 1), 0.8)),
    },
  };
}

/** Copies the original pixel at the offset, so a stroke over its own source does not copy a copy. */
function copied(coverage, offset, opacity) {
  return (pixel, i, layer) => {
    const [x, y] = [i % size.width, Math.floor(i / size.width)];
    const [sx, sy] = [x + offset.x, y + offset.y];
    const inside = sx >= 0 && sy >= 0 && sx < size.width && sy < size.height;
    const source = inside ? layer[sy * size.width + sx] : clear;
    return blendPixel(pixel, source, 'source-over', coverage(x, y) * opacity);
  };
}

function clone({ name, anchor, from, to, width, feather, opacity }) {
  const offset = { x: anchor.x - from.x, y: anchor.y - from.y };
  const line = (wider = 0, softer = 0) => strokeCoverage(from, to, width + wider, feather + softer);
  return {
    name: `Clone stamp ${name}`,
    edge: 'hard',
    async run(page) {
      await use(page, 'clone', { size: width, opacity: opacity * 100, feather: feather * 100 });
      await page.locator('#sample').click();
      await drag(page, anchor, anchor);
      await drag(page, from, to, steps);
    },
    expected: copied(line(), offset, opacity),
    wrong: {
      'an opacity 3 points off': copied(line(), offset, opacity - 0.03),
      'an offset 1 px off': copied(line(), { x: offset.x + 1, y: offset.y }, opacity),
      'a stamp 1 px wider': copied(line(1), offset, opacity),
      'a feather 5 points off': copied(line(0, 0.05), offset, opacity),
    },
  };
}

/** The pencil is at most 3 px wide, so size 40 draws the same line as size 3. */
export const calculatedStrokes = [
  pencil(2, 2),
  pencil(40, 3),
  clone({
    name: 'across its own source',
    anchor: { x: 20, y: 20 },
    from: { x: 45, y: 30 },
    to: { x: 95, y: 70 },
    width: 18,
    feather: 0.5,
    opacity: 0.65,
  }),
  clone({
    name: 'past the edge of the layer',
    anchor: { x: 5, y: 50 },
    from: { x: 40, y: 50 },
    to: { x: 15, y: 60 },
    width: 24,
    feather: 0,
    opacity: 1,
  }),
];
