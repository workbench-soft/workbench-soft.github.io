import { h, render } from 'preact';
import { PartBudget } from '../components/kinetic/ProgressMetrics.tsx';
import { usedParts, partBudget } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string>();

export function updatePartBudget(s: EditorState) {
  const used = usedParts(s.design.parts);
  const budget = partBudget(s.level);
  const key = used + ':' + budget;
  if (rendered.get(s) === key) return;
  render(h(PartBudget, { used, budget }), el('part-budget-panel'));
  rendered.set(s, key);
}
