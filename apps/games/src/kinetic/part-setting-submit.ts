import { partEditCopy } from './part-edit-copy.ts';
import { instanceParameterValue, type InstanceParameter } from '../shared/machine-instance-parameters.ts';
import { validPartSettings } from '../shared/machine-part-settings.ts';
import { mirrored } from '../shared/machine-part-shape.ts';
import { locked } from '../shared/machine-levels.ts';
import type { Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { canEditScene } from './scene-edit-guard.ts';
import { selectionCount } from './selection-state.ts';
import { partSettingParameters } from './part-setting-parameters.ts';
import { settingError, UNCHANGED_SETTING } from './part-setting-value.ts';
import { constructionNotice } from './planar-placement-guard.ts';

export const editablePartSetting = (s: EditorState, part: Part) =>
  canEditScene(s) && selectionCount(s) <= 1 && !locked(part.id);

export function applyPartSetting(
  s: EditorState,
  id: string,
  kind: Part['kind'],
  parameter: InstanceParameter,
  initial: number,
  value: number,
) {
  const current = s.design.parts.find((part) => part.id === id);
  const available = current && partSettingParameters(current.kind, s.level).find((item) => item.key === parameter.key);
  if (
    !current ||
    current.kind !== kind ||
    s.selected !== id ||
    !editablePartSetting(s, current) ||
    !available ||
    Number(instanceParameterValue(current, available)) !== initial
  )
    return partEditCopy().settingChanged;
  const error = settingError(available, value);
  if (error) return error;
  if (initial === value) return UNCHANGED_SETTING;
  const next =
    available.key === 'flip'
      ? mirrored(current)
      : { ...current, [available.key]: available.kind === 'boolean' ? value === 1 : value };
  if (!validPartSettings(next)) return partEditCopy().reviewSettings;
  if (available.key === 'size' || available.key === 'flip') {
    const blocked = constructionNotice(s, [next]);
    if (blocked) return blocked;
  }
  return s.send({ t: 'edit', part: next, base: current }) ? partEditCopy().settingSent : partEditCopy().settingNotSent;
}
