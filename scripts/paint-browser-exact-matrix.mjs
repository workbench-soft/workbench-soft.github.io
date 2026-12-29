import { size } from './paint-browser-exact-expected.mjs';

// Each step takes the frame of the layer and returns the affine matrix that the keyboard command stands for.
export const moved = (dx, dy) => () => [1, 0, 0, 1, dx, dy];

/** Turns around the center of the frame, in steps of 15 degrees. */
export const turned = (steps) => (frame) => {
  const angle = (steps * Math.PI) / 12;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const [x, y] = [frame.x + frame.w / 2, frame.y + frame.h / 2];
  return [cos, sin, -sin, cos, x - cos * x + sin * y, y - sin * x - cos * y];
};

/** Moves the lower right corner, while the upper left corner stays. */
export const resized = (dx, dy) => (frame) => {
  const [sx, sy] = [(frame.w + dx) / frame.w, (frame.h + dy) / frame.h];
  return [sx, 0, 0, sy, frame.x * (1 - sx), frame.y * (1 - sy)];
};

const after = ([a, b, c, d, e, f], [g, h, i, j, k, l]) => [
  a * g + c * h,
  b * g + d * h,
  a * i + c * j,
  b * i + d * j,
  a * k + c * l + e,
  b * k + d * l + f,
];

function frameOf({ x, y, w, h }, [a, b, c, d, e, f]) {
  const corners = [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h],
  ];
  const xs = corners.map(([px, py]) => a * px + c * py + e);
  const ys = corners.map(([px, py]) => b * px + d * py + f);
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  return { x: left, y: top, w: Math.max(...xs) - left, h: Math.max(...ys) - top };
}

/** Draws the original one time with the product of all steps. */
export async function drawnOnce(page, pixels, block, steps) {
  let matrix = [1, 0, 0, 1, 0, 0];
  for (const step of steps) matrix = after(step(frameOf(block, matrix)), matrix);
  const bytes = await page.evaluate(
    ({ width, height, data, matrix }) => {
      // The editor's raster layers use read-optimized contexts. GPU sampling can round differently.
      const canvas = () =>
        Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', {
          willReadFrequently: true,
        });
      const source = canvas();
      source.putImageData(new ImageData(new Uint8ClampedArray(data), width, height), 0, 0);
      const target = canvas();
      target.setTransform(...matrix);
      target.imageSmoothingQuality = 'high';
      target.drawImage(source.canvas, 0, 0);
      return String.fromCharCode(...target.getImageData(0, 0, width, height).data);
    },
    { ...size, data: pixels.flat(), matrix },
  );
  return Buffer.from(bytes, 'latin1');
}
