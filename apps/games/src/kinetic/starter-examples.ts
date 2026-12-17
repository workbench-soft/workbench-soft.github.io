import { spaceFields, type Space } from '../shared/machine-space.ts';
import { seed, type Blueprint } from '../shared/machine.ts';
import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';

export type StarterExample = 'gravity' | 'chain' | 'circuit';
export const starterExamples: StarterExample[] = ['gravity', 'chain', 'circuit'];

const gravity: Blueprint = {
  parts: [
    { id: 'demo-ball', kind: 'ball', x: 240, y: 100, a: 0 },
    { id: 'demo-ramp', kind: 'ramp', x: 290, y: 240, a: 0.3 },
    { id: 'demo-cushion', kind: 'cushion', x: 445, y: 390, a: 0 },
  ],
  links: [],
};
const circuit: Blueprint = {
  parts: [
    { id: 'demo-switch', kind: 'manualSwitch', x: 260, y: 260, a: 0, switchOn: true },
    { id: 'demo-motor', kind: 'switchedWheel', x: 470, y: 260, a: 0 },
    { id: 'demo-cushion', kind: 'cushion', x: 470, y: 430, a: 0 },
  ],
  links: [{ id: 'demo-wire', from: 'demo-switch', to: 'demo-motor', length: 0, type: 'wire' }],
};
const designs: Record<StarterExample, Blueprint> = {
  gravity,
  chain: seed(),
  circuit,
};
export function starterBlueprint(example: StarterExample, now = Date.now()): BlueprintBackup {
  return {
    schemaVersion: 1,
    catalogVersion: 1,
    name: 'Starter example: ' + example,
    savedAt: now,
    level: -1,
    design: structuredClone(designs[example]),
  };
}

export function blankWorkshopBackup(name: string, space: Space, now = Date.now()): BlueprintBackup {
  return {
    schemaVersion: 1,
    catalogVersion: 1,
    name,
    savedAt: now,
    level: -1,
    design: { parts: [], links: [], ...spaceFields(space) },
  };
}
