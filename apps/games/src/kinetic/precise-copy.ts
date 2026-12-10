import { WORLD } from '../shared/machine.ts';
import { defineCopy, fill } from './i18n/define.ts';
import { preciseEurope } from './i18n/text/precise-europe.ts';
import { preciseAsia } from './i18n/text/precise-asia.ts';

const en = {
  title: 'Precise position and rotation',
  fields: ['X (px)', 'Y (px)', 'Rotation (degrees)'],
  help: 'Use a decimal point or comma, without thousands separators.',
  apply: 'Apply position',
  finite: 'Enter a finite number using a decimal point or comma.',
  coordinate: 'Use a coordinate from -{world} to {world} px.',
  rotation: 'Rotation is outside the supported range.',
  refreshed: 'Position changed. Unsubmitted values were refreshed.',
  blocked: 'Position cannot be edited right now.',
  saving: 'Wait for the previous edit to finish saving before applying a position.',
  storage: 'Recover or reconnect the project before applying a position.',
  stale: 'Position changed. Review the latest values before applying.',
  invalid: 'Enter finite coordinates and an angle within the allowed range.',
  unchanged: 'Position has not changed.',
  sent: 'Position change sent.',
  notSent: 'Position change not sent. Try again.',
};
export type PreciseText = { [K in keyof typeof en]: K extends 'fields' ? readonly string[] : string };

const resolve = defineCopy('precise', en, { ...preciseEurope, ...preciseAsia });

export function preciseCopy(locale?: string) {
  const copy = resolve(locale);
  return { ...copy, coordinate: fill(copy.coordinate, { world: WORLD }) };
}
