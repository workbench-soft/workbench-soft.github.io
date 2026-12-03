import { PARTS } from '../shared/machine.ts';
import type { Level } from '../shared/machine-level-types.ts';

export function objectiveRows(level: Level, progress: readonly number[], won: boolean) {
  const completed = new Set(progress);
  const verbs = { deliver: 'Deliver', topple: 'Topple', spin: 'Spin', stop: 'Stop' };
  return level.goals.map((goal, index) => {
    const part = level.parts.find(({ id }) => id === goal.id);
    const name = part ? PARTS[part.kind].name : goal.id;
    return { index, label: verbs[goal.kind] + ' ' + name, done: won || completed.has(index) };
  });
}
