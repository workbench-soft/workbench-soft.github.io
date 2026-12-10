import { updateToolCursor } from './tool-cursor.ts';
import type { EditorState } from './state.ts';
import { PARTS, type Kind } from '../shared/machine.ts';
import { updatePartBudget } from './part-budget-ui.ts';
import { updateFeedback } from './feedback-ui.ts';
import { type Tool } from './state.ts';
import { updateConnectionControls } from './connection-ui.ts';
import { updatePartSettings } from './part-settings-ui.ts';
import { updateSignalStatus } from './signal-status.ts';
import { updatePreciseEdit } from './precise-edit.ts';
import { updateLinkPicker } from './link-picker.ts';
import { updateInventory } from './inventory-ui.ts';
import { updateSelection } from './selection-ui.ts';
import { updateTransport } from './transport-ui.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { updateCampaignBrowser } from './campaign-browser-ui.ts';
import { updateCampaignJump } from './campaign-jump-ui.ts';
import { updateMissionSelector } from './mission-selector-ui.ts';
import { updateToolbar } from './toolbar-ui.ts';
import { updatePartActions } from './part-actions-ui.ts';
import { updateRoomAccess } from './private-room-ui.ts';
import { updateBlueprintBackups } from './blueprint-backup-ui.ts';
import { updateDiagnostics } from './diagnostics-ui.ts';
import { updateLocalDrafts } from './local-drafts-ui.ts';
import { updateProgressBackups } from './progress-backup-ui.ts';
import { updateRejectedEdits } from './rejected-edits-ui.ts';
import { cancelPointers } from './pointer-edit.ts';
import { selectOnly } from './selection-state.ts';
import { selectGroupMember } from './saved-group-selection.ts';
import { updateSavedGroups } from './saved-groups-ui.ts';
import { updateHistory } from './history-ui.ts';
import { updateSelectionActions } from './selection-actions-ui.ts';
import { armPlacement } from './placement-draft.ts';
import { updateArrangement } from './arrange-ui.ts';
import { updateInspection } from './inspection-ui.ts';
import { updateReplayControls } from './replay-ui.ts';
import { updateTutorial } from './tutorial-bridge.ts';

export function inspector(s: EditorState) {
  updateHistory(s);
  updateSelection(
    s,
    (id) => {
      selectGroupMember(s, id);
      inspector(s);
    },
    () => inspector(s),
  );
  updateSavedGroups(s);
  updateSelectionActions(s);
  updateArrangement(s);
  updatePartActions(s);
  updateConnectionControls(s);
  updatePreciseEdit(s);
  updateLinkPicker(s);
  updateMissionSelector(s);
  updateInventory(s, (kind) => setTool(s, 'select', kind));
  updateSignalStatus(s);
  updateInspection(s);
  updateReplayControls(s);
  updatePartSettings(s);
  updatePartBudget(s);
  updateToolbar(s);
  updateTransport(s);
  updateCampaignJump(s);
  updateCampaignBrowser(s);
  updateGoalProgress(s, s.goalProgress);
  updateRoomAccess(s);
  updateRejectedEdits(s);
  updateBlueprintBackups(s);
  updateLocalDrafts(s);
  updateProgressBackups(s);
  updateDiagnostics(s);
  updateTutorial(s);
  s.invalidate();
}

export function setTool(s: EditorState, next: Tool, kind: Kind | null = null, resumeConnection = false) {
  cancelPointers(s);
  s.tool = next;
  const discarded = armPlacement(s, kind);
  updateToolCursor(s);
  if (next !== 'link' || !resumeConnection) s.firstLink = '';
  if (next === 'link') selectOnly(s, s.selected);
  s.ghost = null;
  updateFeedback(
    'notice',
    (discarded ? 'Unfinished preview angle discarded. ' : '') +
      (kind
        ? 'Place ' + PARTS[kind].name + ': click or tap the board, or press Place.'
        : next === 'link'
          ? 'Select two parts to connect.'
          : next === 'pan'
            ? 'Drag to pan. Middle-drag to rotate the 3D view.'
            : 'Drag to move or box-select. Shift-click adds parts. Middle-drag to rotate the 3D view.'),
  );
  inspector(s);
}
