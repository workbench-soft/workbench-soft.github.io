import { h, render } from 'preact';
import { PartBudget } from '../components/kinetic/ProgressMetrics.tsx';
import { LinkLimit } from '../components/kinetic/LinkLimit.tsx';
import { usedParts, partBudget } from '../shared/machine-levels.ts';
import { LIMIT } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string>();

export function updatePartBudget(s: EditorState) {
  const used = usedParts(s.design.parts);
  const budget = partBudget(s.level);
  const links = s.design.links.length;
  const key = used + ':' + budget + ':' + links;
  if (rendered.get(s) === key) return;
  render(
    h('div', { class: 'budget-fields' }, h(PartBudget, { used, budget }), h(LinkLimit, { used: links, limit: LIMIT })),
    el('part-budget-panel'),
  );
  rendered.set(s, key);
}
