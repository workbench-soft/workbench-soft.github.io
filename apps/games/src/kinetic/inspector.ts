import type { EditorState } from './state.ts';
import type { Kind } from '../shared/machine.ts';
import { locked, usedParts, partBudget } from '../shared/machine-levels.ts';
import { el, text } from './dom.ts';
import { type Tool } from './state.ts';
import { canAddPart } from '../shared/machine-inventory.ts';
import { updateConnectionControls } from './connection-ui.ts';
import { updateSignalStatus } from './signal-status.ts';
import { updatePreciseEdit } from './precise-edit.ts';
import { updateLinkPicker } from './link-picker.ts';
import { updateInventory } from './inventory-ui.ts';
import { updateSelection } from './selection-ui.ts';
import { updateTransport } from './transport-ui.ts';
import { updateCampaignJump } from './campaign-jump-ui.ts';
import { updateMissionSelector } from './mission-selector-ui.ts';
import { updateRoomAccess } from './private-room-ui.ts';

export function inspector(s: EditorState) {
  const p = s.design.parts.find((item) => item.id === s.selected);
  updateSelection(s, (id) => {
    s.selected = id;
    inspector(s);
  });
  const canEdit = s.connected && !s.running && s.member?.role !== 'viewer';
  const canAdd = (kind: Kind) => canEdit && canAddPart(s.design.parts, s.level, kind);
  el<HTMLButtonElement>('place-center').disabled = !s.placement || !canAdd(s.placement);
  updateConnectionControls(s);
  updatePreciseEdit(s);
  updateLinkPicker(s);
  updateMissionSelector(s);
  updateInventory(s, (kind) => setTool(s, 'select', kind));
  updateSignalStatus(s);
  text('pos-x', p ? String(Math.round(p.x)) : '—');
  text('pos-y', p ? String(Math.round(p.y)) : '—');
  text('angle', p ? Math.round((p.a * 180) / Math.PI) + '°' : '—');
  text('count', usedParts(s.design.parts) + ' / ' + partBudget(s.level));
  updateTransport(s);
  updateCampaignJump(s);
  updateRoomAccess(s);
  for (const id of [
    'rotate-left',
    'rotate-right',
    'duplicate',
    'delete',
    'move-up',
    'move-down',
    'move-left',
    'move-right',
  ]) {
    el<HTMLButtonElement>(id).disabled = !p || locked(p.id) || !canEdit;
  }
  el<HTMLButtonElement>('duplicate').disabled ||= !p || !canAdd(p.kind);
  s.invalidate();
}

export function setTool(s: EditorState, next: Tool, kind: Kind | null = null) {
  s.tool = next;
  s.placement = kind;
  s.firstLink = '';
  s.ghost = null;
  for (const id of ['select', 'pan', 'link']) el(id).setAttribute('aria-pressed', String(id === next && !kind));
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
