import { locked } from '../shared/machine-levels.ts';
import { precisePose } from '../shared/machine-precision.ts';
import type { EditorState } from './state.ts';
import { el, text } from './dom.ts';

const fields = ['precise-x', 'precise-y', 'precise-angle'] as const;
const inputs = () => fields.map((id) => el<HTMLInputElement>(id));
const selected = (s: EditorState) => s.design.parts.find((p) => p.id === s.selected);

export function updatePreciseEdit(s: EditorState) {
  const p = selected(s);
  const form = el<HTMLFormElement>('precise-edit');
  const enabled = !!p && !locked(p.id) && s.connected && !s.running;
  const key = p ? JSON.stringify([p.id, p.x, p.y, p.a]) : '';
  if (form.dataset.pose !== key) {
    if (form.dataset.pose && form.contains(document.activeElement))
      text('precise-status', 'Position changed. Values refreshed.');
    form.dataset.pose = key;
    const values = p ? [p.x, p.y, (p.a * 180) / Math.PI] : [];
    for (const [i, input] of inputs().entries())
      input.value = values[i] === undefined ? '' : String(Math.round(values[i] * 1000) / 1000);
  }
  for (const input of inputs()) input.disabled = !enabled;
  el<HTMLButtonElement>('apply-pose').disabled = !enabled;
}

export function bindPreciseEdit(s: EditorState) {
  el<HTMLFormElement>('precise-edit').addEventListener('submit', (event) => {
    event.preventDefault();
    const p = selected(s);
    if (!p || locked(p.id) || !s.connected || s.running) return;
    const [x, y, angle] = inputs().map((input) => input.valueAsNumber);
    const next = precisePose(p, x, y, angle);
    if (!next) {
      text('precise-status', 'Enter finite coordinates and an angle within the allowed range.');
      return;
    }
    if (s.send({ t: 'edit', part: next })) text('precise-status', 'Position change sent.');
  });
}
