import { h, render } from 'preact';
import { PartSettingsPanel } from '../components/kinetic/PartSettingsPanel.tsx';
import { validPartSettings } from '../shared/machine-part-settings.ts';
import {
  instanceParameters,
  instanceParameterValue,
  type InstanceParameter,
} from '../shared/machine-instance-parameters.ts';
import { liveSwitchSetting, runSwitchCommand } from './run-switch-model.ts';
import { locked } from '../shared/machine-levels.ts';
import type { Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { buttonPanel } from './button-controls-ui.ts';
import { selectionCount } from './selection-state.ts';

const rendered = new WeakMap<EditorState, string>();
const editable = (s: EditorState, part: Part) =>
  s.connected &&
  selectionCount(s) <= 1 &&
  s.phase === 'edit' &&
  !s.running &&
  !locked(part.id) &&
  s.member?.role !== 'viewer';

function setting(s: EditorState, part: Part, parameter: InstanceParameter, index: number) {
  const live = parameter.key === 'switchOn' ? liveSwitchSetting(s, part.id) : undefined;
  const initial = live ? Number(live.on) : Number(instanceParameterValue(part, parameter));
  const enabled = live ? live.enabled : editable(s, part);
  const key = JSON.stringify([part.id, parameter.key, initial, enabled, s.level, live?.control]);
  return {
    key,
    parameter,
    fieldId: index === 0 ? 'part-setting' : 'part-setting-' + parameter.key,
    initial,
    enabled,
    live: !!live,
    onApply: (value: number) => {
      if (live) {
        const command = runSwitchCommand(s, part.id, live.control, value);
        if (!command) return 'Run or switch state changed. Review the latest values.';
        return s.send(command) ? 'Switch command sent.' : 'Switch command not sent.';
      }
      const current = s.design.parts.find((p) => p.id === part.id);
      if (
        !current ||
        s.selected !== part.id ||
        !editable(s, current) ||
        (parameter.kind === 'number' && s.level !== -1) ||
        Number(instanceParameterValue(current, parameter)) !== initial
      )
        return 'Setting changed or editing is unavailable. Review the latest state.';
      if (parameter.kind === 'boolean' && value !== 0 && value !== 1) return 'Choose ON or OFF.';
      const next = { ...current, [parameter.key]: parameter.kind === 'boolean' ? value === 1 : value };
      if (!validPartSettings(next)) {
        if (parameter.kind === 'boolean') return 'Choose ON or OFF.';
        const type = parameter.kind === 'integer' ? 'a whole number' : 'a finite value';
        return `Use ${type} from ${parameter.min} to ${parameter.max} ${parameter.unit}.`;
      }
      const sent = s.send({ t: 'edit', part: next, base: current });
      return sent ? 'Setting change sent.' : 'Setting change not sent.';
    },
  };
}

export function updatePartSettings(s: EditorState) {
  const part = s.design.parts.find((p) => p.id === s.selected);
  if (part?.kind === 'manualButton') {
    const { key, panel } = buttonPanel(s, part.id);
    if (rendered.get(s) === key) return;
    render(panel, el('part-settings-panel'));
    rendered.set(s, key);
    return;
  }
  const all = part ? instanceParameters(part.kind) : [];
  const parameters = all.filter((p) => p.kind !== 'number' || s.level === -1);
  if (!part || !parameters.length) {
    if (rendered.has(s)) render(null, el('part-settings-panel'));
    rendered.delete(s);
    return;
  }
  const settings = parameters.map((parameter, index) => setting(s, part, parameter, index));
  const key = JSON.stringify(settings.map((item) => item.key));
  if (rendered.get(s) === key) return;
  const panels = settings.map((props) => h(PartSettingsPanel, props));
  render(h('div', null, panels), el('part-settings-panel'));
  rendered.set(s, key);
}
