import { LEVELS, FIRST_CAMPAIGN } from '../shared/machine-levels.ts';
import { AUTHORED_LEVELS, authoredId } from '../shared/machine-authored-public.ts';
import { POWER_START, POWER_COUNT } from '../shared/machine-power-remix-builder.ts';
import { REMIX_START, REMIX_COUNT } from '../shared/machine-remix-builder.ts';
import { CAMPAIGN_COUNT } from '../shared/machine-campaign.ts';
import { campaignAddress } from './campaign-navigation.ts';
import { v2LevelId } from '../shared/machine-v2-id.ts';
import { V2_RECOMMENDED_SEEDS } from '../shared/machine-v2-recommendations.ts';

type Option = { id: number; label: string };
type Group = { label: string; options: Option[] };

const series = (count: number, start: number, prefix: string, direction = 1) =>
  Array.from({ length: count }, (_, i) => ({ id: start + direction * i, label: prefix + (i + 1) }));

export const missionGroups: Group[] = [
  {
    label: 'Inventor stories · authored',
    options: AUTHORED_LEVELS.map((level, i) => ({ id: authoredId(i), label: level.title })),
  },
  {
    label: 'Generator V2',
    options: V2_RECOMMENDED_SEEDS.map((seed) => ({ id: v2LevelId(seed), label: 'Generator V2 · seed ' + seed })),
  },
  { label: 'Power lab · endless', options: series(POWER_COUNT, POWER_START, 'Power lab ', -1) },
  { label: 'Invention remix · endless', options: series(REMIX_COUNT, REMIX_START, 'Remix ') },
  { label: 'Gravity training', options: series(CAMPAIGN_COUNT, FIRST_CAMPAIGN, 'Mission ') },
  { label: 'Classic challenges', options: LEVELS.map((level, id) => ({ id, label: level.title })) },
];

const known = new Set([-1, ...missionGroups.flatMap(({ options }) => options.map(({ id }) => id))]);

export function currentMissionOption(level: number): Option | undefined {
  if (known.has(level)) return undefined;
  const address = campaignAddress(level);
  if (!address) return undefined;
  const label = { power: 'Power lab ', remix: 'Remix ', training: 'Mission ', v2: 'Generator V2 · seed ' }[
    address.kind
  ];
  return { id: level, label: label + address.number };
}
