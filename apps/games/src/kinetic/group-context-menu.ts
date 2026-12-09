import { h, render } from 'preact';
import { GroupContextMenu } from '../components/kinetic/GroupContextMenu.tsx';
import { el } from './dom.ts';
import { createSavedGroup, removeSavedGroup } from './saved-group-actions.ts';
import { savedGroupsModel } from './saved-groups-model.ts';
import { isSelected, selectionVersion } from './selection-state.ts';
import { hit, world } from './viewport.ts';
import type { EditorState } from './state.ts';

type Point = Pick<PointerEvent, 'clientX' | 'clientY'>;
const margin = 8;

function openGroupMenu(s: EditorState, point: Point) {
  if (s.tool !== 'select' || s.placement) return;
  const host = el('group-context-menu-panel');
  if (!host || !HTMLElement.prototype.showPopover) return;
  const model = savedGroupsModel(s);
  const group = model.active || model.member;
  if (!group && !model.canGroup) return;
  const version = selectionVersion(s);
  render(
    h(GroupContextMenu, {
      remove: !!group,
      editable: model.editable,
      onAction: () => {
        if (model.editable && selectionVersion(s) === version) {
          if (group) removeSavedGroup(s, group);
          else createSavedGroup(s);
        }
        menu.hidePopover();
        s.board.focus({ preventScroll: true });
      },
      onLeave: () => {
        if (menu.matches(':popover-open')) menu.hidePopover();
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
  if (part && isSelected(s, part.id)) openGroupMenu(s, point);
}

export function openKeyboardGroupMenu(s: EditorState, event: KeyboardEvent) {
  if (event.key !== 'ContextMenu' && !(event.key === 'F10' && event.shiftKey)) return;
  event.preventDefault();
  const board = s.board.getBoundingClientRect();
  openGroupMenu(s, { clientX: board.left + board.width / 2, clientY: board.top + board.height / 2 });
}
