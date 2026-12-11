import { selectionEditCopy } from './selection-edit-copy.ts';
import { isToggleSwitch } from '../shared/machine-run-switch-events.ts';
import { PARTS, type Link, type Part } from '../shared/machine.ts';
import { partSettingParameters } from './part-setting-parameters.ts';

export type SelectionContextAction = 'fit' | 'connections' | 'settings';

export function selectionContextModel(part: Part | undefined, links: readonly Link[], count: number, level: number) {
  if (!part || !count) return null;
  const spec = PARTS[part.kind];
  const copy = selectionEditCopy();
  const connectionLabel =
    spec.transmission === 'belt'
      ? copy.belt
      : spec.transmission === 'gear' || spec.rack
        ? copy.gear
        : spec.pneumatic
          ? copy.air
          : spec.signal
            ? copy.signal
            : copy.links;
  const parameters = partSettingParameters(part.kind, level);
  const button = part.kind === 'manualButton';
  const settingsLabel = button
    ? copy.pulse
    : isToggleSwitch(part.kind)
      ? copy.switch
      : parameters.length
        ? copy.settings
        : '';
  return {
    id: part.id,
    kind: part.kind,
    count,
    links: links.filter((link) => link.from === part.id || link.to === part.id).length,
    connectionLabel: count === 1 ? connectionLabel : '',
    settingsLabel: count === 1 ? settingsLabel : '',
    settingsTarget: button ? 'press-pulse-button' : 'part-setting',
  };
}

export type SelectionContext = NonNullable<ReturnType<typeof selectionContextModel>>;
