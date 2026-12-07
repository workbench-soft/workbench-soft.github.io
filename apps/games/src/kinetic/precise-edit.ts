import { canEditScene } from './scene-edit-guard.ts';
import { h, render } from 'preact';
import { PrecisePanel } from '../components/kinetic/PrecisePanel.tsx';
import { locked } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { poseSnapshot } from './precise-model.ts';
import { applyPrecisePose } from './precise-submit.ts';
import { selectionCount } from './selection-state.ts';
import { preciseCopy } from './precise-copy.ts';

const rendered = new WeakMap<EditorState, string>();

export function updatePreciseEdit(s: EditorState) {
  const part = s.design.parts.find((p) => p.id === s.selected);
  const pose = poseSnapshot(part);
  const enabled = !!part && selectionCount(s) <= 1 && !locked(part.id) && canEditScene(s);
  const key = JSON.stringify([pose.key, enabled, preciseCopy().lang]);
  if (rendered.get(s) === key) return;
  render(
    h(PrecisePanel, { pose, enabled, onApply: (base, values, changes) => applyPrecisePose(s, base, values, changes) }),
    el('precise-panel'),
  );
  rendered.set(s, key);
}
