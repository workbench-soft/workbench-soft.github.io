import { partEditCopy } from './part-edit-copy.ts';
import { h, render } from 'preact';
import { PartSettingsPanel } from '../components/kinetic/PartSettingsPanel.tsx';
import { instanceParameterValue, type InstanceParameter } from '../shared/machine-instance-parameters.ts';
import { liveSwitchSetting, runSwitchCommand } from './run-switch-model.ts';
import type { Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { buttonPanel } from './button-controls-ui.ts';
import { applyPartSetting, editablePartSetting } from './part-setting-submit.ts';
import { partSettingParameters } from './part-setting-parameters.ts';

const rendered = new WeakMap<EditorState, string>();

function setting(s: EditorState, part: Part, parameter: InstanceParameter, index: number) {
  const live = parameter.key === 'switchOn' ? liveSwitchSetting(s, part.id) : undefined;
  const initial = live ? Number(live.on) : Number(instanceParameterValue(part, parameter));
  const enabled = live ? live.enabled : editablePartSetting(s, part);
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
        if (!command) return partEditCopy().switchChanged;
        return s.send(command) ? partEditCopy().switchSent : partEditCopy().switchNotSent;
      }
      return applyPartSetting(s, part.id, part.kind, parameter, initial, value);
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
  const parameters = part ? partSettingParameters(part.kind, s.level) : [];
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
