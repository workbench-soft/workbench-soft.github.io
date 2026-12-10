import { isCommandId } from '../shared/machine-edit-envelope.ts';
import { MAX_SWITCH_EVENTS, isToggleSwitch } from '../shared/machine-run-switch-events.ts';
import type { EditorState } from './state.ts';
import { selectionCount } from './selection-state.ts';

type Control = NonNullable<EditorState['runControl']>;
type SwitchState = Pick<EditorState, 'runControl' | 'phase' | 'current' | 'connected' | 'member' | 'selected'> & {
  selectedIds?: Set<string>;
};
type ButtonState = SwitchState & Pick<EditorState, 'signals'>;

export function readRunControl(value: { runId?: unknown; switchRevision?: unknown }): Control | undefined {
  const { runId, switchRevision } = value;
  if (
    !isCommandId(runId) ||
    typeof switchRevision !== 'number' ||
    !Number.isSafeInteger(switchRevision) ||
    switchRevision < 0 ||
    switchRevision > MAX_SWITCH_EVENTS
  )
    return;
  return { runId, switchRevision };
}

export function liveSwitchSetting(s: SwitchState, id: string) {
  const control = s.runControl;
  const part = s.current.get(id);
  if (!control || !part || !isToggleSwitch(part.kind) || (s.phase !== 'running' && s.phase !== 'paused')) return;
  const enabled =
    s.connected && s.member?.role !== 'viewer' && selectionCount(s) <= 1 && control.switchRevision < MAX_SWITCH_EVENTS;
  return { on: part.switchOn ?? false, control, enabled };
}

export function runSwitchCommand(s: SwitchState, id: string, base: Control, value: number) {
  const setting = liveSwitchSetting(s, id);
  if (
    !setting?.enabled ||
    s.selected !== id ||
    setting.control.runId !== base.runId ||
    setting.control.switchRevision !== base.switchRevision ||
    (value !== 0 && value !== 1) ||
    setting.on === (value === 1)
  )
    return;
  return { t: 'run-switch', id, on: value === 1, ...base };
}

export function liveButtonSetting(s: ButtonState, id: string) {
  const control = s.runControl;
  if (!control || s.current.get(id)?.kind !== 'manualButton' || (s.phase !== 'running' && s.phase !== 'paused')) return;
  const enabled =
    s.connected && s.member?.role !== 'viewer' && selectionCount(s) <= 1 && control.switchRevision < MAX_SWITCH_EVENTS;
  return { active: s.signals.has(id), control, enabled };
}

export function runButtonCommand(s: ButtonState, id: string, base: Control) {
  const setting = liveButtonSetting(s, id);
  if (
    !setting?.enabled ||
    s.selected !== id ||
    setting.control.runId !== base.runId ||
    setting.control.switchRevision !== base.switchRevision
  )
    return;
  return { t: 'run-switch', id, on: true, ...base };
}
