// Each article of the astrology section, by group, in the order the index shows them.
// The id `<group>/<slug>` is also the path under /skyaltar/astrology/, so the app can link to it.
export const signs = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const;
export type Sign = (typeof signs)[number];

const planets = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const animals = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'];
const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '11', '22', '33'];

export const elements = ['fire', 'earth', 'air', 'water'];
export const modalities = ['cardinal', 'fixed', 'mutable'];

export const groups = {
  basics: ['natal-chart', 'sun-sign', 'moon-sign', 'rising-sign'],
  signs: [...signs],
  planets,
  houses: Array.from({ length: 12 }, (_, i) => String(i + 1)),
  aspects: ['conjunction', 'sextile', 'square', 'trine', 'opposition'],
  elements: [...elements],
  modalities: [...modalities],
  compatibility: [...signs],
  'chinese-zodiac': ['overview', ...animals],
  numerology: ['overview', ...numbers],
};
export type Group = keyof typeof groups;

export const ids = Object.entries(groups).flatMap(([g, slugs]) => slugs.map((s) => `${g}/${s}`));
