import type { Kind, Part } from './machine.ts';
import type { GoalTolerance } from './machine-goal-tolerances.ts';
import type { GoalEvidence } from './machine-goal-evidence.ts';
import type { EvidenceRole } from './machine-evidence-roles.ts';
import type { HoleFields, LevelTerrain } from './machine-terrain-types.ts';
import type { Space } from './machine-space.ts';
import type { GenreGoalFields, GenreGoalKind } from './machine-genre-goal-types.ts';

export type Goal = {
  kind: 'deliver' | 'topple' | 'spin' | 'stop' | 'hole' | GenreGoalKind;
  id: string;
  x: number;
  y: number;
  /** Repeated identical delivery kinds require distinct contacted player parts. */
  via?: Kind | readonly Kind[];
  viaIds?: readonly string[];
  evidence?: GoalEvidence;
  tolerance?: GoalTolerance;
  maxSpeed?: number;
  spin?: number;
  motion?: 'up';
} & HoleFields &
  GenreGoalFields;
export type Inventory = Partial<Record<Kind, number>>;
export type Level = {
  /** Absent means `planar`. */
  space?: Space;
  title: string;
  description: string;
  budget: number;
  parts: Part[];
  goals: Goal[];
  inventory?: Inventory;
  difficulty?: string;
  hint?: string;
  completion?: 'accumulate';
  evidenceRoles?: readonly EvidenceRole[];
  wires?: number;
  transmissions?: number;
  ropes?: number;
  springs?: number;
  welds?: number;
  hoses?: number;
  /** Gravity in g, 0 to 2. Absent means 1 (G12). */
  gravity?: number;
  /** Air density relative to the default, 0 to 2. Absent means 1 (G12). */
  airDensity?: number;
} & LevelTerrain;
