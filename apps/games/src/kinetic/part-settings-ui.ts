import { h, render } from 'preact';
import { PartSettingsPanel } from '../components/kinetic/PartSettingsPanel.tsx';
import { validPartSettings } from '../shared/machine-part-settings.ts';
import { instanceParameters, instanceParameterValue } from '../shared/machine-instance-parameters.ts';
import { locked } from '../shared/machine-levels.ts';
import type { Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string>();
const editable = (s: EditorState, part: Part) =>
  s.connected && s.phase === 'edit' && !s.running && !locked(part.id) && s.member?.role !== 'viewer';
const initialValue = (part: Part) => {
  const parameter = instanceParameters(part.kind)[0];
  return parameter ? Number(instanceParameterValue(part, parameter)) : undefined;
};

export function updatePartSettings(s: EditorState) {
  const part = s.design.parts.find((p) => p.id === s.selected);
  const kind = part?.kind;
  if (!part || (kind !== 'manualSwitch' && kind !== 'adjustableTimer')) {
    if (rendered.has(s)) render(null, el('part-settings-panel'));
    rendered.delete(s);
    return;
  }
  const initial = initialValue(part);
  if (initial === undefined) return;
  const enabled = editable(s, part);
  const key = JSON.stringify([part.id, kind, initial, enabled]);
  if (rendered.get(s) === key) return;
  render(
    h(PartSettingsPanel, {
      key,
      kind,
      initial,
      enabled,
      onApply: (value) => {
        const current = s.design.parts.find((p) => p.id === part.id);
        if (!current || s.selected !== part.id || !editable(s, current) || initialValue(current) !== initial)
          return 'Setting changed or editing is unavailable. Review the latest state.';
        if (kind === 'manualSwitch' && value !== 0 && value !== 1) return 'Choose ON or OFF.';
        const next =
          kind === 'manualSwitch' ? { ...current, switchOn: value === 1 } : { ...current, delayTicks: value };
        if (!validPartSettings(next)) return 'Use a whole number of ticks from 1 to 600.';
        return s.send({ t: 'edit', part: next, base: current }) ? 'Setting change sent.' : 'Setting change not sent.';
      },
    }),
    el('part-settings-panel'),
  );
  rendered.set(s, key);
}
