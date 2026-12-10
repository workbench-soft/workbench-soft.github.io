import data from './machine-curated-campaign.json' with { type: 'json' };
import type { CampaignMission } from './machine-curated-types.ts';

export const CAMPAIGN_CHAPTERS = [
  { id: 1, title: 'Gravity School', description: 'Guide falling objects with limited materials.' },
  { id: 2, title: 'Bounce Lab', description: 'Shape rebounds, direction and soft landings.' },
  { id: 3, title: 'Balance & Motion', description: 'Work with pivots, weights and guided motion.' },
  { id: 4, title: 'Animal Workshop', description: 'Turn a hamster wheel into a useful machine.' },
  { id: 5, title: 'Power & Transport', description: 'Move and select materials with belts and fields.' },
  { id: 6, title: 'Ropes & Gears', description: 'Transmit power and trade speed for force.' },
  { id: 7, title: 'Sensors & Timing', description: 'Control when and how long a machine runs.' },
  { id: 8, title: 'Logic Factory', description: 'Combine signals into precise permissions.' },
  { id: 9, title: 'Hybrid Machines', description: 'Connect physical actions to electrical decisions.' },
  { id: 10, title: 'Master Inventor', description: 'Build and debug complete causal chains.' },
  { id: 11, title: 'Tunnels & Niches', description: 'Route the ball through pipes, slots and gates.' },
] as const;

export const CURATED_CAMPAIGN = data as CampaignMission[];
const missions = new Map(CURATED_CAMPAIGN.map((mission) => [mission.id, mission]));
export const curatedMission = (id: number) => missions.get(id);

export function nextCuratedMission(id: number): number | undefined {
  const index = CURATED_CAMPAIGN.findIndex((mission) => mission.id === id);
  return index < 0 ? undefined : CURATED_CAMPAIGN[index + 1]?.id;
}
