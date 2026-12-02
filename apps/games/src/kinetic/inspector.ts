import type { EditorState } from './state.ts';
import { type Kind } from '../shared/machine.ts';
import { locked, usedParts, partBudget } from '../shared/machine-levels.ts';
import { el, text } from './dom.ts';
import { type Tool } from './state.ts';
import { canAddPart, springBudget } from '../shared/machine-inventory.ts';
import { updateInventory } from './inventory-ui.ts';

export function inspector(s: EditorState) {
  const p = s.design.parts.find((item) => item.id === s.selected);
  text('selection', p ? p.kind + (locked(p.id) ? ' (locked)' : '') : 'No part selected');
  const picker = el<HTMLSelectElement>('part-picker');
  const key = JSON.stringify(s.design.parts.map(({ id, kind }) => [id, kind]));
  if (key !== s.partListKey) {
    s.partListKey = key;
    picker.replaceChildren(
      new Option('Choose a part', ''),
      ...s.design.parts.map(
        (item, i) => new Option(`${i + 1}. ${item.kind}${locked(item.id) ? ' (locked)' : ''}`, item.id),
      ),
    );
  }
  picker.value = s.selected;
  const canEdit = s.connected && !s.running;
  const canAdd = (kind: Kind) => canEdit && canAddPart(s.design.parts, s.level, kind);
  el<HTMLButtonElement>('place-center').disabled = !s.placement || !canAdd(s.placement);
  const canLink = canEdit && s.design.links.length < springBudget(s.level);
  el<HTMLButtonElement>('connect-selected').disabled = !canLink || !s.selected;
  el<HTMLButtonElement>('link').disabled = !canLink;
  el<HTMLSelectElement>('level').disabled = !s.connected;
  updateInventory(s);
  text('pos-x', p ? String(Math.round(p.x)) : '—');
  text('pos-y', p ? String(Math.round(p.y)) : '—');
  text('angle', p ? Math.round((p.a * 180) / Math.PI) + '°' : '—');
  text('count', usedParts(s.design.parts) + ' / ' + partBudget(s.level));
  text('mode', s.running ? 'RUNNING' : 'EDIT');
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
    el<HTMLButtonElement>(id).disabled = !p || locked(p.id) || s.running || !s.connected;
  }
  el<HTMLButtonElement>('duplicate').disabled ||= !p || !canAdd(p.kind);
  el<HTMLButtonElement>('play').disabled = s.running || !s.connected;
  el<HTMLButtonElement>('pause').disabled = !s.running || !s.connected;
  el<HTMLButtonElement>('reset').disabled = !s.connected;
  s.invalidate();
}

export function setTool(s: EditorState, next: Tool, kind: Kind | null = null) {
  s.tool = next;
  s.placement = kind;
  s.firstLink = '';
  s.ghost = null;
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-kind]')) {
    button.setAttribute('aria-pressed', String(button.dataset.kind === kind));
  }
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
