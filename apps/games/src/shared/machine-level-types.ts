import type { Kind, Part } from './machine.ts';
import type { GoalEvidence } from './machine-goal-evidence.ts';

export type Goal = {
  kind: 'deliver' | 'topple' | 'spin' | 'stop';
  id: string;
  x: number;
  y: number;
  via?: Kind | readonly Kind[];
  evidence?: GoalEvidence;
  maxSpeed?: number;
  spin?: number;
  motion?: 'up';
};
export type Inventory = Partial<Record<Kind, number>>;
export type Level = {
  title: string;
  description: string;
  budget: number;
  parts: Part[];
  goals: Goal[];
  inventory?: Inventory;
  difficulty?: string;
  hint?: string;
  completion?: 'accumulate';
  wires?: number;
  transmissions?: number;
  ropes?: number;
  springs?: number;
  welds?: number;
};
