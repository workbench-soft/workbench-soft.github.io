import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { MissionObjective } from '../components/kinetic/MissionObjective.tsx';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateGoalProgress(s: EditorState, progress: number[] = []) {
  const mission = getLevel(s.level);
  const goals = mission?.goals ?? [];
  const completed = new Set(progress);
  s.goalProgress = goals.flatMap((_, i) => (s.won || completed.has(i) ? [i] : []));
  const key = JSON.stringify([s.level, s.won, s.goalProgress]);
  if (rendered.get(s) === key) return;
  render(h(MissionObjective, { level: s.level, mission, progress: s.goalProgress, won: s.won }), el('objective-panel'));
  rendered.set(s, key);
}
