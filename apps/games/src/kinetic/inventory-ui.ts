import { PARTS, type Kind } from '../shared/machine.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { remaining } from '../shared/machine-inventory.ts';
import type { EditorState } from './state.ts';

export function updateInventory(s: EditorState) {
  const inventory = getLevel(s.level)?.inventory;
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-kind]')) {
    const kind = button.dataset.kind as Kind;
    const available = remaining(s.design.parts, s.level, kind);
    button.hidden = !!inventory && !(kind in inventory);
    button.disabled = !s.connected || s.running || available === 0;
    const count = button.querySelector<HTMLElement>('[data-stock]');
    const label = inventory ? available + ' left' : PARTS[kind].category;
    if (count && count.textContent !== label) count.textContent = label;
    button.setAttribute('aria-label', PARTS[kind].name + ', ' + label);
  }
}
