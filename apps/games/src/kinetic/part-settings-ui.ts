import { h, render } from 'preact';
import { PartSettingsPanel } from '../components/kinetic/PartSettingsPanel.tsx';
import { validPartSettings } from '../shared/machine-part-settings.ts';
import { instanceParameters, instanceParameterValue } from '../shared/machine-instance-parameters.ts';
import { liveSwitchSetting, runSwitchCommand } from './run-switch-model.ts';
import { locked } from '../shared/machine-levels.ts';
import type { Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string>();
const editable = (s: EditorState, part: Part) =>
  s.connected && s.phase === 'edit' && !s.running && !locked(part.id) && s.member?.role !== 'viewer';

export function updatePartSettings(s: EditorState) {
  const part = s.design.parts.find((p) => p.id === s.selected);
  const parameter = part && instanceParameters(part.kind)[0];
  if (!part || !parameter || (parameter.kind === 'number' && s.level !== -1)) {
    if (rendered.has(s)) render(null, el('part-settings-panel'));
    rendered.delete(s);
    return;
  }
  const live = parameter.key === 'switchOn' ? liveSwitchSetting(s, part.id) : undefined;
  const initial = live ? Number(live.on) : Number(instanceParameterValue(part, parameter));
  const enabled = live ? live.enabled : editable(s, part);
  const key = JSON.stringify([part.id, parameter.key, initial, enabled, s.level, live?.control]);
  if (rendered.get(s) === key) return;
  render(
    h(PartSettingsPanel, {
      key,
      parameter,
      initial,
      enabled,
      live: !!live,
      onApply: (value) => {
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
          return `Use ${parameter.kind === 'integer' ? 'a whole number' : 'a finite value'} from ${parameter.min} to ${parameter.max} ${parameter.unit}.`;
        }
        return s.send({ t: 'edit', part: next, base: current }) ? 'Setting change sent.' : 'Setting change not sent.';
      },
    }),
    el('part-settings-panel'),
  );
  rendered.set(s, key);
}
