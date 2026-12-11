import type { Lang } from '../langs.ts';
import type { Level } from '../machine-level-types.ts';
import type { CuratedMission } from '../machine-curated-types.ts';
import type { Part } from '../machine.ts';
import { chapterMission, type Meta } from '../walled/builder.ts';
import type { WalledLine } from '../walled/text-types.ts';
import { workshopFinal, type Joint } from './final-hints.ts';

export type Setup = { parts: Part[]; goals: Level['goals']; solution: Part[]; joints?: Joint[] };

const nudge = { position: 4, angle: 0.03 };
/** The construction hint of each chapter 13 level in LANGS order, for the hint Worker. */
export const WORKSHOP_FINAL = new Map<Level, readonly string[]>();
const COUNTS = { wire: 'wires', belt: 'transmissions', rope: 'ropes' } as const;

// A chapter 13 Workshop Classics mission: a long chain of W18 parts with player parts and connections.
export function workshop(meta: Omit<Meta, 'perturbation'>, text: Record<Lang, WalledLine>, setup: Setup) {
  const joints = setup.joints ?? [];
  const { parts, goals, solution } = setup;
  const finals = workshopFinal(parts, solution, joints);
  const mission: CuratedMission = chapterMission(13, { ...meta, perturbation: nudge }, text, finals[0], {
    parts,
    goals,
    solution,
  });
  for (const [type, field] of Object.entries(COUNTS)) {
    const count = joints.filter((joint) => joint[2] === type).length;
    if (count) mission.level[field] = count;
  }
  if (joints.length) mission.solutionWires = joints.map(([from, to]) => [from, to]);
  WORKSHOP_FINAL.set(mission.level, finals);
  return mission;
}
