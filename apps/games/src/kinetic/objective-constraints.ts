import type { Goal, Level } from '../shared/machine-level-types.ts';
import { deliveryTolerance } from '../shared/machine-goal-tolerances.ts';
import { objectivePartName } from './objective-part-name.ts';
import { objectiveEvent } from './objective-event-model.ts';
import { genreGoalRules } from './genre-goal-copy.ts';
import { objectiveCopy } from './objective-copy.ts';
import { fill } from './i18n/define.ts';
import { partName } from './part-name.ts';

export function objectiveConstraints(level: Level, goal: Goal) {
  const t = objectiveCopy();
  const rules: string[] = genreGoalRules(goal);
  if (goal.kind === 'spin' && goal.spin !== undefined)
    rules.push(fill(goal.spin < 0 ? t.rotationCcw : t.rotationCw, { spin: goal.spin }));
  if (goal.kind === 'stop') rules.push(t.stopRule);
  if (goal.kind === 'topple') rules.push(t.toppleRule);
  if (goal.kind === 'deliver') {
    const tolerance = deliveryTolerance(goal);
    rules.push(fill(t.deliverRule, { x: goal.x, y: goal.y, tx: tolerance.x, ty: tolerance.y }));
  }
  if (goal.motion === 'up') rules.push(t.upRule);
  if (goal.maxSpeed !== undefined) rules.push(fill(t.maxSpeed, { speed: goal.maxSpeed }));
  if (goal.via) {
    const kinds = typeof goal.via === 'string' ? [goal.via] : goal.via;
    rules.push(fill(t.mechanismPath, { path: kinds.map((kind) => partName(kind)).join(t.pathJoin) }));
  }
  if (goal.viaIds)
    rules.push(fill(t.componentPath, { path: goal.viaIds.map((id) => objectivePartName(level, id)).join(t.pathJoin) }));
  const evidence = goal.evidence;
  const routes = evidence ? (evidence.sequence === undefined ? evidence.alternatives : [evidence.sequence]) : [];
  return {
    rules,
    routes: routes.map((route) => route.map((event) => objectiveEvent(level, event))),
    forbidden: evidence?.forbidden?.map((event) => objectiveEvent(level, event)) ?? [],
  };
}
