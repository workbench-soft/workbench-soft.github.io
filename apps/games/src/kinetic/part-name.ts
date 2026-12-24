import { PARTS, type Kind } from '../shared/machine.ts';
import { fill } from './i18n/define.ts';
import { partText } from './part-text-copy.ts';
import { catapultCopy } from './catapult-copy.ts';
import { slackHoistCopy } from './slack-hoist-copy.ts';
import { latchCopy } from './latch-copy.ts';
import { chainCopy } from './chain-copy.ts';
import { drawnPathCopy } from './drawn-path-copy.ts';
import { runnerCopy } from './runner-copy.ts';
import { RUNNER_PARTS } from '../shared/machine-runner-catalog.ts';
import { propCopy } from './prop-copy.ts';
import { PIPE_PARTS } from '../shared/machine-pipe-catalog.ts';
import { PROP_PARTS } from '../shared/machine-prop-catalog.ts';

import { nailCopy } from './nail-copy.ts';
import { NAIL_PARTS } from '../shared/machine-nail-catalog.ts';
import { surpriseCopy } from './surprise-copy.ts';
import { SURPRISE_PARTS } from '../shared/machine-surprise-catalog.ts';

const PROP_KINDS = [...Object.keys(PIPE_PARTS), ...Object.keys(PROP_PARTS)];
import { fireCopy, fireDetails } from './fire-copy.ts';
import { FIRE_PARTS } from '../shared/machine-fire-catalog.ts';
import { applianceCopy } from './appliance-copy.ts';
import { APPLIANCE_PARTS } from '../shared/machine-appliance-catalog.ts';
import { launcherCopy, launcherDetails } from './launcher-copy.ts';
import { LAUNCHER_PARTS } from '../shared/machine-launcher-catalog.ts';
import { lightCopy, lightDetails } from './light-copy.ts';
import { LIGHT_PARTS } from '../shared/machine-light-catalog.ts';
import { airCopy, airDetails } from './air-copy.ts';
import { AIR_PARTS } from '../shared/machine-air-catalog.ts';
import { animalCopy } from './animal-copy.ts';
import { ANIMAL_PARTS } from '../shared/machine-animal-catalog.ts';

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
  drawnChute: drawnPathCopy,
  ...Object.fromEntries(Object.keys(RUNNER_PARTS).map((kind) => [kind, runnerCopy])),
  ...Object.fromEntries(Object.keys(FIRE_PARTS).map((kind) => [kind, fireCopy])),
  ...Object.fromEntries(Object.keys(APPLIANCE_PARTS).map((kind) => [kind, applianceCopy])),
  ...Object.fromEntries(PROP_KINDS.map((kind) => [kind, propCopy])),
  ...Object.fromEntries(Object.keys(LAUNCHER_PARTS).map((kind) => [kind, launcherCopy])),
  ...Object.fromEntries(Object.keys(NAIL_PARTS).map((kind) => [kind, nailCopy])),
  ...Object.fromEntries(Object.keys(LIGHT_PARTS).map((kind) => [kind, lightCopy])),
  ...Object.fromEntries(Object.keys(SURPRISE_PARTS).map((kind) => [kind, surpriseCopy])),
  ...Object.fromEntries(Object.keys(AIR_PARTS).map((kind) => [kind, airCopy])),
  ...Object.fromEntries(Object.keys(ANIMAL_PARTS).map((kind) => [kind, animalCopy])),
};

// Library text of kinds whose description lives in a 9-language catalogue.
const DETAILS: Partial<Record<Kind, NameCopy>> = {
  drawnChute: (locale) => drawnPathCopy(locale).detail,
  ...Object.fromEntries(
    Object.keys(RUNNER_PARTS).map((kind) => [kind, (locale?: string) => runnerCopy(locale).detail]),
  ),
  ...Object.fromEntries(Object.keys(FIRE_PARTS).map((kind) => [kind, (locale?: string) => fireDetails(PARTS, locale)])),
  ...Object.fromEntries(
    Object.keys(APPLIANCE_PARTS).map((kind) => [kind, (locale?: string) => applianceCopy(locale).detail]),
  ),
  ...Object.fromEntries(PROP_KINDS.map((kind) => [kind, (locale?: string) => propCopy(locale).detail])),
  ...Object.fromEntries(Object.keys(LAUNCHER_PARTS).map((kind) => [kind, launcherDetails])),
  ...Object.fromEntries(Object.keys(NAIL_PARTS).map((kind) => [kind, (locale?: string) => nailCopy(locale).detail])),
  ...Object.fromEntries(
    Object.keys(LIGHT_PARTS).map((kind) => [kind, (locale?: string) => lightDetails(PARTS, locale)]),
  ),
  ...Object.fromEntries(
    Object.keys(SURPRISE_PARTS).map((kind) => [kind, (locale?: string) => surpriseCopy(locale).detail]),
  ),
  ...Object.fromEntries(Object.keys(AIR_PARTS).map((kind) => [kind, (locale?: string) => airDetails(PARTS, locale)])),
  ...Object.fromEntries(
    Object.keys(ANIMAL_PARTS).map((kind) => [kind, (locale?: string) => animalCopy(locale).detail]),
  ),
};

export function partDetail(kind: Kind, locale?: string): string | undefined {
  return DETAILS[kind]?.(locale)[kind] ?? partText(kind, locale)?.[1];
}

export function partName(kind: Kind, locale?: string): string {
  return LOCALIZED[kind]?.(locale)[kind] ?? partText(kind, locale)?.[0] ?? PARTS[kind].name;
}

export function catapultSummary(kind: Kind, locale?: string): string {
  const torque = PARTS[kind].catapult?.torque ?? 0;
  return fill(catapultCopy(locale).summary, { name: partName(kind, locale), torque });
}

/** Inspector summary for a release latch: a spring catapult or the gravity latch. */
export function latchSummary(kind: Kind, locale?: string): string {
  return PARTS[kind].catapult ? catapultSummary(kind, locale) : latchCopy(locale).gravityLatch;
}
