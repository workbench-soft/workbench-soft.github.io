import { h, render } from 'preact';
import { ArrangePanel } from '../components/kinetic/ArrangePanel.tsx';
import { arrangementContext, arrangementModel } from './arrange-model.ts';
import { performArrangement } from './arrange-actions.ts';
import { readSaveStatus } from './save-status-state.ts';
import { el } from './dom.ts';
import type { EditorState } from './state.ts';
import { finishRotationDrag } from './rotation-finish.ts';

const rendered = new WeakMap<EditorState, string>();
export function updateArrangement(s: EditorState) {
  const model = arrangementModel(s, readSaveStatus(s)),
    context = arrangementContext(s);
  if (model.reason && finishRotationDrag(s, false, model.reason)) s.invalidate();
  const key = JSON.stringify([model, context]);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  render(
    h(ArrangePanel, { model, context, onAction: (operation) => performArrangement(s, operation, context) }),
    el('arrange-panel'),
  );
}
