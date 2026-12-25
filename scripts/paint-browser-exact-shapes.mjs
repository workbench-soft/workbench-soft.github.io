import { drag } from './paint-browser-move.mjs';
import { arrowPath, ellipseArea, ellipsePath, penArea, rectArea, rectPath } from './paint-browser-exact-area.mjs';
import { a, b, color, steps, use } from './paint-browser-exact-tools.mjs';

const shorter = { x: b.x - 1, y: b.y };
const right = [a, b].map(({ x, y }) => ({ x: x + 1, y }));

/** `area` is the share of a pixel that the shape covers. `wrong` holds results the same limits must reject. */
function shape({ name, tool, width, opacity, filled, area, wrong }) {
  return {
    name: `${name} at ${opacity}%`,
    async run(page) {
      await use(page, tool, { size: width, opacity, color });
      if (filled !== undefined) await page.locator('#filled').setChecked(filled);
      await drag(page, a, b, steps);
    },
    expected: { area, opacity },
    wrong: {
      // A pen of 3 px or less covers no 3 x 3 block whole, so only the wider shapes prove their opacity.
      ...(width > 3 && { 'an opacity 3 points off': { area, opacity: opacity + 3 } }),
      ...Object.fromEntries(Object.entries(wrong).map(([label, other]) => [label, { area: other, opacity }])),
    },
  };
}

/** `path` gives the center line of the pen. */
function outline(name, tool, width, path, wrong = {}) {
  const drawn = (from, to, pen = width) => penArea(path(from, to), pen);
  return shape({
    name,
    tool,
    width,
    opacity: 50,
    filled: tool === 'rect' || tool === 'ellipse' ? false : undefined,
    area: drawn(a, b),
    wrong: {
      'a pen 1 px wider': drawn(a, b, width + 1),
      'a shape 1 px to the right': drawn(...right),
      'a shape 1 px shorter': drawn(a, shorter),
      ...wrong,
    },
  });
}

function filled(name, tool, area) {
  return shape({
    name,
    tool,
    width: 4,
    opacity: 70,
    filled: true,
    area: area(a, b),
    wrong: { 'a shape 1 px to the right': area(...right), 'a shape 1 px shorter': area(a, shorter) },
  });
}

/** The head of an arrow is 3 pen widths long, and 10 px at least. */
export const calculatedShapes = [
  outline('line', 'line', 7, (from, to) => [from, to]),
  outline('arrow', 'arrow', 6, (from, to) => arrowPath(from, to, 18), {
    'a head 1 px longer': penArea(arrowPath(a, b, 19), 6),
  }),
  outline('thin arrow', 'arrow', 2, (from, to) => arrowPath(from, to, 10), {
    'a head 1 px longer': penArea(arrowPath(a, b, 11), 2),
  }),
  outline('rectangle outline', 'rect', 5, rectPath),
  outline('ellipse outline', 'ellipse', 6, ellipsePath),
  filled('filled rectangle', 'rect', rectArea),
  filled('filled ellipse', 'ellipse', ellipseArea),
];
