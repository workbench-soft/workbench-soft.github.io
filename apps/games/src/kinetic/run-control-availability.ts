import type { EditorState } from './state.ts';
import { updateTransport } from './transport-ui.ts';
import { updateSelectionActions } from './selection-actions-ui.ts';
import { refreshInventory } from './inventory-ui.ts';
import { updatePartActions } from './part-actions-ui.ts';
import { updateHistory } from './history-ui.ts';
import { updatePreciseEdit } from './precise-edit.ts';
import { updatePartSettings } from './part-settings-ui.ts';
import { updateConnectionControls } from './connection-ui.ts';
import { projectPanels } from './project-panels-loader.ts';
import { updateReplayControls } from './replay-ui.ts';
import { updateLinkPicker } from './link-picker.ts';
import { updateArrangement } from './arrange-ui.ts';
import { refreshMountedCampaignBrowser } from './campaign-browser-ui.ts';
import { updateCampaignJump } from './campaign-jump-ui.ts';
import { updateMissionSelector } from './mission-selector-ui.ts';

export function updateRunAvailability(s: EditorState) {
  updateTransport(s);
  updateMissionSelector(s);
  updateCampaignJump(s);
  refreshMountedCampaignBrowser(s);
  updateSelectionActions(s);
  updatePartActions(s);
  refreshInventory(s);
  updateHistory(s);
  updatePreciseEdit(s);
  updatePartSettings(s);
  updateConnectionControls(s);
  projectPanels.update(s);
  updateReplayControls(s);
  updateLinkPicker(s);
  updateArrangement(s);
}
