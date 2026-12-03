import { PARTS, type Kind } from '../shared/machine.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { inventorySnapshot } from '../shared/machine-inventory.ts';
import type { EditorState } from './state.ts';

export function updateInventory(s: EditorState) {
  const inventory = getLevel(s.level)?.inventory;
  const remaining = inventorySnapshot(s.design.parts, s.level);
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-kind]')) {
    const kind = button.dataset.kind as Kind;
    const available = remaining(kind);
    button.hidden = !!inventory && !(kind in inventory);
    button.disabled = !s.connected || s.running || available === 0;
    const count = button.querySelector<HTMLElement>('[data-stock]');
    const label = inventory ? available + ' left' : PARTS[kind].category;
    if (count && count.textContent !== label) count.textContent = label;
    const aria = PARTS[kind].name + ', ' + label;
    if (button.getAttribute('aria-label') !== aria) button.setAttribute('aria-label', aria);
  }
}
