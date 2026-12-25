import { LEVELS, FIRST_CAMPAIGN } from '../shared/machine-levels.ts';
import { AUTHORED_LEVELS, authoredId } from '../shared/machine-authored-public.ts';
import { POWER_START, POWER_COUNT } from '../shared/machine-power-remix-builder.ts';
import { REMIX_START, REMIX_COUNT } from '../shared/machine-remix-builder.ts';
import { CAMPAIGN_COUNT } from '../shared/machine-campaign.ts';
import { campaignAddress } from './campaign-navigation.ts';
import { v2LevelId } from '../shared/machine-v2-id.ts';
import { V2_RECOMMENDED_SEEDS } from '../shared/machine-v2-recommendations.ts';
import { fill } from './i18n/define.ts';
import { missionMenuCopy } from './mission-menu-copy.ts';

type Option = { id: number; label: string };
type Group = { label: string; options: Option[] };

const series = (count: number, start: number, label: string, direction = 1) =>
  Array.from({ length: count }, (_, i) => ({ id: start + direction * i, label: fill(label, { n: i + 1 }) }));

/** Mission picker groups in the current language. */
export function missionGroups(): Group[] {
  const t = missionMenuCopy();
  return [
    { label: t.authored, options: AUTHORED_LEVELS.map((level, i) => ({ id: authoredId(i), label: level.title })) },
    {
      label: t.generator,
      options: V2_RECOMMENDED_SEEDS.map((seed) => ({ id: v2LevelId(seed), label: fill(t.seedItem, { n: seed }) })),
    },
    { label: t.power, options: series(POWER_COUNT, POWER_START, t.powerItem, -1) },
    { label: t.remix, options: series(REMIX_COUNT, REMIX_START, t.remixItem) },
    { label: t.training, options: series(CAMPAIGN_COUNT, FIRST_CAMPAIGN, t.trainingItem) },
    { label: t.classic, options: LEVELS.map((level, id) => ({ id, label: level.title })) },
  ];
}

const known = new Set([-1, ...missionGroups().flatMap(({ options }) => options.map(({ id }) => id))]);

export function currentMissionOption(level: number): Option | undefined {
  if (known.has(level)) return undefined;
  const address = campaignAddress(level);
  if (!address) return undefined;
  const t = missionMenuCopy();
  const label = { power: t.powerItem, remix: t.remixItem, training: t.trainingItem, v2: t.seedItem, v3: t.wallItem }[
    address.kind
  ];
  return { id: level, label: fill(label, { n: address.number }) };
}
