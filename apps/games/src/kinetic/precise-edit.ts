import { canEditScene } from './scene-edit-guard.ts';
import { h, render } from 'preact';
import { PrecisePanel } from '../components/kinetic/PrecisePanel.tsx';
import { locked } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { poseSnapshot } from './precise-model.ts';
import { applyPrecisePose, preciseSaveReason } from './precise-submit.ts';
import { readSaveStatus } from './save-status-state.ts';
import { selectionCount } from './selection-state.ts';
import { preciseCopy } from './precise-copy.ts';
import { spatialController } from './spatial/mode.ts';

const rendered = new WeakMap<EditorState, string>();

export function updatePreciseEdit(s: EditorState) {
  const spatial = spatialController(s);
  if (spatial) {
    rendered.delete(s);
    return spatial.updatePose(s);
  }
  const part = s.design.parts.find((p) => p.id === s.selected);
  const pose = poseSnapshot(part);
  const enabled = !!part && selectionCount(s) <= 1 && !locked(part.id) && canEditScene(s);
  const saveBlocked = enabled ? preciseSaveReason(s, readSaveStatus(s)) : '';
  const key = JSON.stringify([pose.key, enabled, saveBlocked, preciseCopy().lang]);
  if (rendered.get(s) === key) return;
  render(
    h(PrecisePanel, {
      pose,
      enabled,
      saveBlocked,
      onApply: (base, values, changes) => applyPrecisePose(s, base, values, changes, undefined, readSaveStatus(s)),
    }),
    el('precise-panel'),
  );
  rendered.set(s, key);
}
