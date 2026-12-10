import { objectivePartName } from './objective-part-name.ts';
import { objectiveConstraints } from './objective-constraints.ts';
import { genreGoalLabel } from './genre-goal-copy.ts';
import type { Level } from '../shared/machine-level-types.ts';

export function objectiveRows(level: Level, progress: readonly number[], won: boolean) {
  const completed = new Set(progress);
  const verbs = { deliver: 'Deliver', topple: 'Topple', spin: 'Spin', stop: 'Stop', hole: 'Sink' };
  return level.goals.map((goal, index) => {
    const name = objectivePartName(level, goal.id);
    return {
      index,
      label: (genreGoalLabel(goal) ?? verbs[goal.kind as keyof typeof verbs]) + ' ' + name,
      done: won || completed.has(index),
      requirements: objectiveConstraints(level, goal),
    };
  });
}
