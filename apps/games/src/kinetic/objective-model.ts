import { objectivePartName } from './objective-part-name.ts';
import { objectiveConstraints } from './objective-constraints.ts';
import { genreGoalLabel } from './genre-goal-copy.ts';
import type { Level } from '../shared/machine-level-types.ts';
import { objectiveCopy } from './objective-copy.ts';
import { fill } from './i18n/define.ts';

export function objectiveRows(level: Level, progress: readonly number[], won: boolean) {
  const completed = new Set(progress);
  const t = objectiveCopy();
  const verbs = { deliver: t.deliver, topple: t.topple, spin: t.spin, stop: t.stop, hole: t.hole };
  return level.goals.map((goal, index) => {
    const name = objectivePartName(level, goal.id);
    const verb = genreGoalLabel(goal) ?? verbs[goal.kind as keyof typeof verbs];
    return {
      index,
      label: fill(t.goal, { verb, name }),
      done: won || completed.has(index),
      requirements: objectiveConstraints(level, goal),
    };
  });
}
