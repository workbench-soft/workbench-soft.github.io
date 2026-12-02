import type { EditorState } from './state.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { el, text } from './dom.ts';

export function updateGoalProgress(s: EditorState, progress: number[] = []) {
  const goals = getLevel(s.level)?.goals ?? [];
  s.goalProgress = s.won ? goals.map((_, i) => i) : progress;
  el('goal-progress').hidden = goals.length < 2;
  if (goals.length > 1) text('goal-progress', s.goalProgress.length + ' / ' + goals.length + ' objectives complete');
}
