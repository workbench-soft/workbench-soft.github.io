import type { Kind, Part } from './machine.ts';

export type Goal = {
  kind: 'deliver' | 'topple';
  id: string;
  x: number;
  y: number;
  via?: Kind;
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
};
