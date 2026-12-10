import { h, render } from 'preact';
import { GroupContextMenu } from '../components/kinetic/GroupContextMenu.tsx';
import { el } from './dom.ts';
import { createSavedGroup, removeSavedGroup } from './saved-group-actions.ts';
import { savedGroupsModel } from './saved-groups-model.ts';
import { isSelected, selectionCount } from './selection-state.ts';
import { selectCanvasPart } from './saved-group-selection.ts';
import { inspector } from './inspector.ts';
import { selectionActionContext, selectionUnchanged } from './selection-action-context.ts';
import { selectionActionModel } from './selection-action-model.ts';
import { performSelectionAction } from './selection-actions.ts';
import { readClipboard } from './clipboard-state.ts';
import { readSaveStatus } from './save-status-state.ts';
import { hit, world } from './viewport.ts';
import type { EditorState } from './state.ts';

type Point = Pick<PointerEvent, 'clientX' | 'clientY'>;
const margin = 8;

function openGroupMenu(s: EditorState, point: Point) {
  const count = selectionCount(s);
  if (!count) return;
  const host = el('group-context-menu-panel');
  if (!host || !HTMLElement.prototype.showPopover) return;
  const model = savedGroupsModel(s);
  const group = model.active || model.member;
  const clipboard = readClipboard(s);
  const selection = selectionActionModel(s, readSaveStatus(s), clipboard.busy);
  const context = selectionActionContext(s);
  const close = () => {
    menu.hidePopover();
    s.board.focus({ preventScroll: true });
  };
  render(
    h(GroupContextMenu, {
      count,
      deleteReason: selection.delete
        ? ''
        : clipboard.busy
          ? 'Wait for the current clipboard operation.'
          : selection.deleteReason,
      groupAction: group ? 'remove' : model.canGroup ? 'create' : undefined,
      groupingEnabled: model.editable,
      onDelete: () => {
        close();
        void performSelectionAction(s, 'delete', context);
      },
      onGroup: () => {
        close();
        if (!model.editable || !selectionUnchanged(s, context)) return;
        if (group) removeSavedGroup(s, group);
        else createSavedGroup(s);
      },
    }),
    host,
  );
  const menu = el('group-context-menu');
  menu.style.left = margin + 'px';
  menu.style.top = margin + 'px';
  if (!menu.matches(':popover-open')) menu.showPopover();
  const rect = menu.getBoundingClientRect();
  menu.style.left = Math.max(margin, Math.min(point.clientX, window.innerWidth - rect.width - margin)) + 'px';
  menu.style.top = Math.max(margin, Math.min(point.clientY, window.innerHeight - rect.height - margin)) + 'px';
  menu.querySelector('button')?.focus({ preventScroll: true });
}

export function openPointerGroupMenu(s: EditorState, point: Point) {
  const { x, y } = world(s, point);
  const part = hit(s, x, y);
  if (!part) return;
  if (!isSelected(s, part.id)) {
    s.firstLink = '';
    selectCanvasPart(s, part.id, false);
    inspector(s);
  }
  openGroupMenu(s, point);
}

export function openKeyboardGroupMenu(s: EditorState, event: KeyboardEvent) {
  if (event.key !== 'ContextMenu' && !(event.key === 'F10' && event.shiftKey)) return;
  event.preventDefault();
  const board = s.board.getBoundingClientRect();
  openGroupMenu(s, { clientX: board.left + board.width / 2, clientY: board.top + board.height / 2 });
}
