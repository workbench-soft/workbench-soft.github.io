import type { EditorState } from './state.ts';
import type { Kind } from '../shared/machine.ts';
import { usedParts, partBudget } from '../shared/machine-levels.ts';
import { text } from './dom.ts';
import { type Tool } from './state.ts';
import { updateConnectionControls } from './connection-ui.ts';
import { updateSignalStatus } from './signal-status.ts';
import { updatePreciseEdit } from './precise-edit.ts';
import { updateLinkPicker } from './link-picker.ts';
import { updateInventory } from './inventory-ui.ts';
import { updateSelection } from './selection-ui.ts';
import { updateTransport } from './transport-ui.ts';
import { updateCampaignJump } from './campaign-jump-ui.ts';
import { updateMissionSelector } from './mission-selector-ui.ts';
import { updateToolbar } from './toolbar-ui.ts';
import { updatePartActions } from './part-actions-ui.ts';

export function inspector(s: EditorState) {
  updateSelection(s, (id) => {
    s.selected = id;
    inspector(s);
  });
  updatePartActions(s);
  updateConnectionControls(s);
  updatePreciseEdit(s);
  updateLinkPicker(s);
  updateMissionSelector(s);
  updateInventory(s, (kind) => setTool(s, 'select', kind));
  updateSignalStatus(s);
  text('count', usedParts(s.design.parts) + ' / ' + partBudget(s.level));
  updateToolbar(s);
  updateTransport(s);
  updateCampaignJump(s);
  s.invalidate();
}

export function setTool(s: EditorState, next: Tool, kind: Kind | null = null) {
  s.tool = next;
  s.placement = kind;
  s.firstLink = '';
  s.ghost = null;
  text(
    'notice',
    kind
      ? 'Click the workbench to place a ' + kind + '.'
      : next === 'link'
        ? 'Select two parts to connect.'
        : next === 'pan'
          ? 'Drag to pan.'
          : 'Drag parts to move them. Run to see what happens.',
  );
  inspector(s);
}
