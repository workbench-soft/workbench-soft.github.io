import { h } from 'preact';
import { PulseButtonPanel } from '../components/kinetic/PulseButtonPanel.tsx';
import { liveButtonSetting, runButtonCommand } from './run-switch-model.ts';
import type { EditorState } from './state.ts';
import { workshopActionsCopy } from './workshop-actions-copy.ts';

export function buttonPanel(s: EditorState, id: string) {
  const setting = liveButtonSetting(s, id);
  const enabled = setting?.enabled ?? false;
  const active = setting?.active ?? false;
  const paused = s.phase === 'paused';
  return {
    key: JSON.stringify([id, 'button', enabled, active, paused, setting?.control]),
    panel: h(PulseButtonPanel, {
      key: id,
      enabled,
      active,
      paused,
      onPress: () => {
        const command = setting && runButtonCommand(s, id, setting.control);
        if (!command) return workshopActionsCopy().pressChanged;
        return workshopActionsCopy()[s.send(command) ? 'pressSent' : 'pressNotSent'];
      },
    }),
  };
}
