import { WORLD } from '../../shared/machine.ts';
import { drawnPathCopy } from '../drawn-path-copy.ts';
import { drawsPath } from '../drawn-path-draft.ts';
import { canEditScene } from '../scene-edit-guard.ts';
import type { EditorState } from '../state.ts';
import { FLOOR_Y, spatialSession } from './session.ts';

const controls = new WeakMap<EditorState, { label: HTMLLabelElement; input: HTMLInputElement }>();

export function chuteHeightControl(s: EditorState) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  const copy = drawnPathCopy();
  label.className = 'chute-height';
  label.lang = copy.lang;
  label.hidden = true;
  input.id = 'chute-height';
  input.type = 'number';
  input.inputMode = 'numeric';
  input.min = String(FLOOR_Y - WORLD);
  input.max = String(FLOOR_Y + WORLD);
  input.step = '1';
  label.append(copy.height, input);
  input.addEventListener('input', () => {
    if (label.hidden || !input.value || !input.validity.valid || !canEditScene(s) || s.running) return;
    spatialSession(s).gridY = FLOOR_Y - input.valueAsNumber;
    s.invalidate();
  });
  input.addEventListener('blur', () => {
    input.value = String(FLOOR_Y - spatialSession(s).gridY);
  });
  controls.set(s, { label, input });
  return label;
}

export function syncChuteHeight(s: EditorState) {
  const control = controls.get(s);
  if (!control) return;
  const { label, input } = control;
  const { view, gridY } = spatialSession(s);
  const hidden = !drawsPath(s) || s.running || !canEditScene(s) || (view !== 'top' && view !== 'perspective');
  if (label.hidden !== hidden) label.hidden = hidden;
  if (hidden || document.activeElement === input) return;
  const height = String(FLOOR_Y - gridY);
  if (input.value !== height) input.value = height;
}
