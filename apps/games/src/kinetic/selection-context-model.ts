import { isToggleSwitch } from '../shared/machine-run-switch-events.ts';
import { PARTS, type Link, type Part } from '../shared/machine.ts';
import { partSettingParameters } from './part-setting-parameters.ts';

export type SelectionContextAction = 'fit' | 'connections' | 'settings';

export function selectionContextModel(part: Part | undefined, links: readonly Link[], count: number, level: number) {
  if (!part || !count) return null;
  const spec = PARTS[part.kind];
  const connectionLabel =
    spec.transmission === 'belt'
      ? 'Belt connections'
      : spec.transmission === 'gear' || spec.rack
        ? 'Gear connections'
        : spec.pneumatic
          ? 'Air connections'
          : spec.signal
            ? 'Signal connections'
            : 'Connections';
  const parameters = partSettingParameters(part.kind, level);
  const button = part.kind === 'manualButton';
  const settingsLabel = button
    ? 'Pulse button controls'
    : isToggleSwitch(part.kind)
      ? 'Switch controls'
      : parameters.length
        ? 'Part settings'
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
