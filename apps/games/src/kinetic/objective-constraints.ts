import { PARTS } from '../shared/machine.ts';
import type { Goal, Level } from '../shared/machine-level-types.ts';
import { deliveryTolerance } from '../shared/machine-goal-tolerances.ts';
import { objectivePartName } from './objective-part-name.ts';
import { objectiveEvent } from './objective-event-model.ts';
import { genreGoalRules } from './genre-goal-copy.ts';

export function objectiveConstraints(level: Level, goal: Goal) {
  const rules: string[] = genreGoalRules(goal);
  if (goal.kind === 'spin' && goal.spin !== undefined)
    rules.push(
      'Rotation ' +
        (goal.spin < 0 ? '≤ ' : '≥ ') +
        goal.spin +
        ' rad/s (' +
        (goal.spin < 0 ? 'counterclockwise' : 'clockwise') +
        ').',
    );
  if (goal.kind === 'stop')
    rules.push('Start under power, then remove the signal and slow below 0.1 rad/s in either direction.');
  if (goal.kind === 'topple') rules.push('Tilt past 53.13° from upright toward either side, before passing 126.87°.');
  if (goal.kind === 'deliver') {
    const tolerance = deliveryTolerance(goal);
    rules.push(
      'Receiver centre (' +
        goal.x +
        ', ' +
        goal.y +
        '); tolerance ±' +
        tolerance.x +
        ' px horizontally and ±' +
        tolerance.y +
        ' px vertically.',
    );
  }
  if (goal.motion === 'up') rules.push('Pass the receiver moving upward faster than 20 px/s.');
  if (goal.maxSpeed !== undefined) rules.push('Total speed ≤ ' + goal.maxSpeed + ' px/s.');
  if (goal.via) {
    const kinds = typeof goal.via === 'string' ? [goal.via] : goal.via;
    rules.push('Required mechanism path, in order: ' + kinds.map((kind) => PARTS[kind].name).join(', then ') + '.');
  }
  if (goal.viaIds)
    rules.push(
      'Required component path, in order: ' +
        goal.viaIds.map((id) => objectivePartName(level, id)).join(', then ') +
        '.',
    );
  const evidence = goal.evidence;
  const routes = evidence ? (evidence.sequence === undefined ? evidence.alternatives : [evidence.sequence]) : [];
  return {
    rules,
    routes: routes.map((route) => route.map((event) => objectiveEvent(level, event))),
    forbidden: evidence?.forbidden?.map((event) => objectiveEvent(level, event)) ?? [],
  };
}
