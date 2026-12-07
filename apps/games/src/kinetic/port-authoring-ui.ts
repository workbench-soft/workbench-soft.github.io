import type { EditorState } from './state.ts';
import { readSaveStatus } from './save-status-state.ts';
import { portUnavailable } from './port-authoring-availability.ts';
import { choosePort } from './port-authoring-state.ts';
import { compatiblePortTargets } from './port-authoring-targets.ts';
import { portSnap } from './port-authoring-snap.ts';
import { selectOnly, selectionCount } from './selection-state.ts';
import { prepareSelectionChange } from './group-selection-ui.ts';
import { updateFeedback } from './feedback-ui.ts';
import { inspector } from './inspector.ts';
import { updateConnectionControls } from './connection-ui.ts';

export function portHandlers(s: EditorState) {
  return {
    onPort: (id: string) => {
      if (selectionCount(s) > 1 || !choosePort(s, id)) return;
      prepareSelectionChange(s, false);
      updateConnectionControls(s);
      s.invalidate();
    },
    onTarget: (id: string) => {
      if (selectionCount(s) > 1) return;
      const target = compatiblePortTargets(s).find((item) => item.id === id);
      if (!target) return;
      prepareSelectionChange(s, false);
      selectOnly(s, target.partId);
      choosePort(s, target.portId);
      inspector(s);
    },
    onSnap: () => {
      const reason = portUnavailable(s, readSaveStatus(s));
      if (reason) return updateFeedback('notice', reason);
      const plan = portSnap(s);
      if (!plan) return updateFeedback('notice', 'No valid nearby drive snap. Review the selected parts and spacing.');
      if (s.send({ t: 'edit', ...plan }))
        updateFeedback('notice', 'Drive spacing change sent. Connect the ports after the move is saved.');
    },
  };
}
