import type { ModeCommand } from '../../shared/machine-mode-command.ts';
import type { ModeText } from '../../kinetic/mode-copy.ts';
import type { ModeView } from '../../kinetic/mode-client.ts';

export type ModePlayProps = {
  view: ModeView;
  text: ModeText;
  connected: ReadonlySet<string>;
  onCommand: (cmd: ModeCommand) => void;
};

// The key keeps focus on the same action when the actions before it change.
export const action = (label: string, onClick: () => void) => (
  <button key={label} type="button" onClick={onClick}>
    {label}
  </button>
);
