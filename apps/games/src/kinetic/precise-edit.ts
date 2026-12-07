import { canEditScene } from './scene-edit-guard.ts';
import { h, render } from 'preact';
import { PrecisePanel } from '../components/kinetic/PrecisePanel.tsx';
import { locked } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { parsePose, poseSnapshot, type PoseValues, type PoseChanges } from './precise-model.ts';
import { selectionCount } from './selection-state.ts';
import { preciseCopy } from './precise-copy.ts';

const rendered = new WeakMap<EditorState, string>();

function apply(s: EditorState, key: string, values: PoseValues, changes: PoseChanges): string {
  const copy = preciseCopy();
  const part = s.design.parts.find((p) => p.id === s.selected);
  if (!part || selectionCount(s) > 1 || locked(part.id) || !canEditScene(s))
    return copy.blocked;
  if (poseSnapshot(part).key !== key) return copy.stale;
  const next = parsePose(part, values, changes);
  if (!next) return copy.invalid;
  return s.send({ t: 'edit', base: part, part: next }) ? copy.sent : copy.notSent;
}

export function updatePreciseEdit(s: EditorState) {
  const part = s.design.parts.find((p) => p.id === s.selected);
  const pose = poseSnapshot(part);
  const enabled = !!part && selectionCount(s) <= 1 && !locked(part.id) && canEditScene(s);
  const key = JSON.stringify([pose.key, enabled, preciseCopy().lang]);
  if (rendered.get(s) === key) return;
  render(
    h(PrecisePanel, { pose, enabled, onApply: (base, values, changes) => apply(s, base, values, changes) }),
    el('precise-panel'),
  );
  rendered.set(s, key);
}
