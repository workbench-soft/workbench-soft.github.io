import { authoredLevelAt } from '../shared/machine-authored-public.ts';
import type { Space } from '../shared/machine-space.ts';

export type Dimension = '2D' | '3D';
export type CampaignDimension = Dimension | '2D / 3D';

export const dimensionOf = (world?: { space?: Space }): Dimension => (world?.space === 'spatial' ? '3D' : '2D');

// Classic and generated ranges are planar. Read authored metadata without generating levels.
export const missionDimension = (id: number): Dimension => dimensionOf(authoredLevelAt(id));

export function campaignDimension(missions: readonly { id: number }[]): CampaignDimension {
  const modes = new Set(missions.map(({ id }) => missionDimension(id)));
  return modes.size > 1 ? '2D / 3D' : (modes.values().next().value ?? '2D');
}
