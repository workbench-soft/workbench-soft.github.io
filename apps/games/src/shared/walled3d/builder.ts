import { LANGS, type Lang } from '../langs.ts';
import type { CuratedMission } from '../machine-curated-types.ts';
import type { Level } from '../machine-level-types.ts';
import { spatialFinal } from '../spatial-missions/final-hints.ts';
import { rampPose } from '../spatial-missions/geometry.ts';
import { chapterMission, type Meta, type Recipe } from '../walled/builder.ts';
import type { WalledLine } from '../walled/text-types.ts';

type Setup = Omit<Recipe, 'space'> & {
  /** Level fields the recipe does not carry, such as a larger budget or accumulated goals. */
  level?: Partial<Level>;
  /** A construction step for a part other than a ramp, before the ramps. */
  note?: Record<Lang, string>;
  /** Connections the reference makes between its own and the given parts. */
  wires?: CuratedMission['solutionWires'];
};

const nudge = { position: 8, angle: 0.0873 };

/** Construction hints of CH05 missions in LANGS order, kept out of the browser by the Worker. */
export const WALLED3D_FINAL = new Map<Level, readonly string[]>();

// A CH05 mission: chapter 11 rules (walls, zones, niches, doors) in the spatial world.
export function walled3d(meta: Omit<Meta, 'perturbation'>, text: Record<Lang, WalledLine>, setup: Setup) {
  const { level, note, wires, ...recipe } = setup;
  const ramps = recipe.solution.filter((part) => part.kind === 'ramp').map(rampPose);
  const finals = spatialFinal(ramps).map((line, index) => {
    const lang = LANGS[index];
    return note ? [note[lang], line].join(lang === 'zh' || lang === 'ja' ? '' : ' ') : line;
  });
  const mission: CuratedMission = chapterMission(11, { ...meta, perturbation: nudge }, text, finals[0], {
    space: 'spatial',
    ...recipe,
  });
  Object.assign(mission.level, level);
  if (wires) mission.solutionWires = wires;
  WALLED3D_FINAL.set(mission.level, finals);
  return mission;
}
