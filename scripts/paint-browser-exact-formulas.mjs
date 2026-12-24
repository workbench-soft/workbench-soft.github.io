// W3C Compositing and Blending Level 1, on channels from 0 to 1. Nothing here calls a canvas.
const softLight = (b, s) => {
  if (s <= 0.5) return b - (1 - 2 * s) * b * (1 - b);
  const d = b <= 0.25 ? ((16 * b - 12) * b + 4) * b : Math.sqrt(b);
  return b + (2 * s - 1) * (d - b);
};
const hardLight = (b, s) => (s <= 0.5 ? 2 * b * s : 1 - 2 * (1 - b) * (1 - s));

const separable = {
  'source-over': (_b, s) => s,
  multiply: (b, s) => b * s,
  screen: (b, s) => b + s - b * s,
  overlay: (b, s) => hardLight(s, b),
  darken: Math.min,
  lighten: Math.max,
  'color-dodge': (b, s) => (b === 0 ? 0 : s === 1 ? 1 : Math.min(1, b / (1 - s))),
  'color-burn': (b, s) => (b === 1 ? 1 : s === 0 ? 0 : 1 - Math.min(1, (1 - b) / s)),
  'hard-light': hardLight,
  'soft-light': softLight,
  difference: (b, s) => Math.abs(b - s),
  exclusion: (b, s) => b + s - 2 * b * s,
};

const lum = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
const sat = (color) => Math.max(...color) - Math.min(...color);

function setLum(color, target) {
  const shift = target - lum(color);
  const moved = color.map((channel) => channel + shift);
  const low = Math.min(...moved);
  const high = Math.max(...moved);
  return moved.map((channel) => {
    let value = channel;
    if (low < 0) value = target + ((value - target) * target) / (target - low);
    if (high > 1) value = target + ((value - target) * (1 - target)) / (high - target);
    return value;
  });
}

function setSat(color, target) {
  const low = Math.min(...color);
  const range = sat(color);
  return color.map((channel) => (range ? ((channel - low) * target) / range : 0));
}

const nonseparable = {
  hue: (b, s) => setLum(setSat(s, sat(b)), lum(b)),
  saturation: (b, s) => setLum(setSat(b, sat(s)), lum(b)),
  color: (b, s) => setLum(s, lum(b)),
  luminosity: (b, s) => setLum(b, lum(s)),
};

export const blendModes = [...Object.keys(separable), ...Object.keys(nonseparable)];

const unit = (pixel) => pixel.slice(0, 3).map((channel) => channel / 255);

/** Draws one straight RGBA pixel over another. Returns premultiplied levels from 0 to 255, not rounded. */
export function blendPixel(backdrop, source, mode = 'source-over', coverage = 1) {
  const [cb, cs] = [unit(backdrop), unit(source)];
  const ab = backdrop[3] / 255;
  const as = (source[3] / 255) * coverage;
  const mixed = nonseparable[mode]?.(cb, cs) ?? cb.map((channel, i) => separable[mode](channel, cs[i]));
  const color = cb.map((b, i) => as * (1 - ab) * cs[i] + as * ab * mixed[i] + (1 - as) * ab * b);
  return [...color, as + ab * (1 - as)].map((value) => value * 255);
}

/** Removes `coverage` of a pixel, as the eraser and Clear do. */
export function erasePixel(pixel, coverage) {
  return premultiplied(pixel).map((value) => value * (1 - coverage));
}

/** Straight RGBA to the premultiplied levels in which a canvas stores and rounds its pixels. */
export function premultiplied([r, g, b, a]) {
  return [(r * a) / 255, (g * a) / 255, (b * a) / 255, a];
}
