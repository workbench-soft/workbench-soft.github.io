import { defineCopy } from './i18n/define.ts';
import { drawnPathAsiaNordic } from './i18n/text/drawn-path-asia.ts';
import { drawnPathEurope } from './i18n/text/drawn-path.ts';

export type DrawnPathText = {
  drawnChute: string;
  detail: { drawnChute: string };
  start: string;
  next: string;
  second: string;
  bend: string;
  full: string;
  finish: string;
};

const en: DrawnPathText = {
  drawnChute: 'Drawn chute',
  detail: {
    drawnChute: 'Set points in the 3D workshop to lay a chute through them. Its rims keep a ball on the track.',
  },
  start: 'Set the first point of the chute. Page Up, Page Down or Shift + wheel changes its height.',
  next: 'Points: {n}. Add another, or press Enter to finish. Backspace or a tap on the last point removes it.',
  second: 'Add a second point first.',
  bend: 'This bend is too tight. Move the point farther away or turn less.',
  full: 'A chute has up to {n} points. Finish this one and start another.',
  finish: 'Finish the chute',
};

export const drawnPathCopy = defineCopy('kinetic.drawn-path', en, { ...drawnPathEurope, ...drawnPathAsiaNordic });
