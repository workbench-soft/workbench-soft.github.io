import { PARTS, type Kind } from '../shared/machine.ts';
import { fill } from './i18n/define.ts';
import { catapultCopy } from './catapult-copy.ts';
import { slackHoistCopy } from './slack-hoist-copy.ts';
import { latchCopy } from './latch-copy.ts';
import { chainCopy } from './chain-copy.ts';
import { fireCopy } from './fire-copy.ts';

type NameCopy = (locale?: string) => Partial<Record<Kind, string>>;

// Kinds whose names already live in a 9-language catalogue. Others fall
// back to the catalogue's English name until their copy moves too.
const LOCALIZED: Partial<Record<Kind, NameCopy>> = {
  slackLiftingBlock: slackHoistCopy,
  slackRatioLift: slackHoistCopy,
  springCatapult: catapultCopy,
  longCatapult: catapultCopy,
  chainBead: chainCopy,
  heavyChainLink: chainCopy,
  candle: fireCopy,
  match: fireCopy,
  fuse: fireCopy,
  flint: fireCopy,
  dynamite: fireCopy,
  powderKeg: fireCopy,
  nitro: fireCopy,
  rocket: fireCopy,
  detonator: fireCopy,
  brickPanel: fireCopy,
  plankWall: fireCopy,
};

export function partName(kind: Kind, locale?: string): string {
  return LOCALIZED[kind]?.(locale)[kind] ?? PARTS[kind].name;
}

export function catapultSummary(kind: Kind, locale?: string): string {
  const torque = PARTS[kind].catapult?.torque ?? 0;
  return fill(catapultCopy(locale).summary, { name: partName(kind, locale), torque });
}

/** Inspector summary for a release latch: a spring catapult or the gravity latch. */
export function latchSummary(kind: Kind, locale?: string): string {
  return PARTS[kind].catapult ? catapultSummary(kind, locale) : latchCopy(locale).gravityLatch;
}
