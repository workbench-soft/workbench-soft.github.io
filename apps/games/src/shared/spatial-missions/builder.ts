import type { Lang } from '../langs.ts';
import type { CuratedMission } from '../machine-curated-types.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { Part } from '../machine.ts';
import { chapterMission, type Meta } from '../walled/builder.ts';
import type { WalledLine } from '../walled/text-types.ts';
import { spatialFinal, type RampPose } from './final-hints.ts';
import { ball, cup, floorAround, pocket, ramp } from './geometry.ts';

type Setup = {
  drop: readonly [x: number, y: number, z: number];
  cup: readonly [x: number, z: number];
  /** Heading of the ball as it reaches the cup; walls behind the cup catch it. */
  arrival: number;
  ramps: readonly RampPose[];
  fixed?: Part[];
  terrain?: TerrainPiece[];
  floor?: TerrainPiece[];
};

const nudge = { position: 4, angle: 0.03 };

// A chapter 12 mission: a ball, a cup in depth and the player ramps of the reference.
export function spatial(
  meta: Omit<Meta, 'perturbation'>,
  text: Record<Lang, WalledLine>,
  setup: Setup,
): CuratedMission {
  const [hx, hz] = setup.cup;
  return chapterMission(12, { ...meta, perturbation: nudge }, text, spatialFinal(setup.ramps)[0], {
    space: 'spatial',
    parts: [ball(...setup.drop), ...(setup.fixed ?? [])],
    goals: [cup(hx, hz)],
    terrain: [...(setup.floor ?? floorAround(hx, hz)), ...pocket(hx, hz, setup.arrival), ...(setup.terrain ?? [])],
    solution: setup.ramps.map((pose, index) => ramp('solution-ramp-' + (index + 1), pose)),
  });
}
