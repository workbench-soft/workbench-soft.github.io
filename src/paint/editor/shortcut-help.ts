import { toolNames, toolShortcuts } from '../../../public/paint/modules/tool-presentation.js';

type Shortcut = readonly [string, string];

const keys = ['q', 'v', ...Object.keys(toolShortcuts).filter((key) => key !== 'q' && key !== 'v')];
const groups: readonly (readonly [string, readonly Shortcut[]])[] = [
  ['Tools', keys.map((key) => [key.toUpperCase(), toolNames[toolShortcuts[key]]] as const)],
  [
    'Editing',
    [
      ['Ctrl / ⌘ + Z', 'Undo'],
      ['Ctrl / ⌘ + Shift + Z', 'Redo'],
      ['Ctrl / ⌘ + Y', 'Redo (alternative)'],
      ['Ctrl / ⌘ + S', 'Export'],
      ['Ctrl / ⌘ + A', 'Select all'],
      ['Ctrl / ⌘ + D', 'Clear selection'],
      ['Delete / Backspace', 'Delete selected pixels'],
      ['Esc', 'Cancel recognition, gesture or selection'],
    ],
  ],
  [
    'Canvas and selection',
    [
      ['Space + drag', 'Pan canvas'],
      ['Middle mouse + drag', 'Pan canvas'],
      ['Arrows', 'Pan canvas (drawing tools)'],
      ['Shift + arrows', 'Pan faster (drawing tools)'],
      ['Ctrl / ⌘ + 0', 'Fit image'],
      ['Ctrl / ⌘ + 1', 'Actual size'],
      ['Ctrl / ⌘ + = / −', 'Zoom in / out'],
      ['Alt / Option', 'Temporarily switch Move / previous tool'],
      ['Alt / Option + click', 'Set clone anchor (Clone stamp)'],
      ['Arrows, Enter', 'Aim and select (Smart Select)'],
      ['Shift + arrows', 'Fine aim (Smart Select)'],
      ['Arrows', 'Move selection or layer (Move)'],
      ['Shift + arrows', 'Move faster (Move)'],
      ['Ctrl / ⌘ + arrows', 'Resize (Move)'],
      ['[ / ]', 'Rotate (Move)'],
      ['Shift + drag', 'Constrain drawing or movement'],
      ['Ctrl / ⌘ + wheel', 'Zoom canvas'],
    ],
  ],
];

function renderReference(host: HTMLElement) {
  if (host.childElementCount) return;
  for (const [title, rows] of groups) {
    const heading = document.createElement('h3');
    heading.textContent = title;
    const list = document.createElement('dl');
    for (const [key, label] of rows) {
      const name = document.createElement('dt');
      name.textContent = label;
      const value = document.createElement('dd');
      const kbd = document.createElement('kbd');
      kbd.textContent = key;
      value.append(kbd);
      list.append(name, value);
    }
    host.append(heading, list);
  }
}

export function initializeShortcutHelp() {
  const button = document.getElementById('shortcutHelpButton');
  const panel = document.getElementById('shortcutHelpPanel');
  const host = document.getElementById('shortcutHelpList');
  if (!button || !panel || !host) return (_event: KeyboardEvent) => false;
  panel.addEventListener('toggle', () => {
    const open = panel.matches(':popover-open');
    if (open) renderReference(host);
    button.setAttribute('aria-expanded', String(open));
  });
  return (event: KeyboardEvent) => {
    if (!panel.matches(':popover-open')) return false;
    if (event.key === 'Escape') {
      event.preventDefault();
      panel.hidePopover();
      button.focus({ preventScroll: true });
      return true;
    }
    return event.target instanceof Node && (panel.contains(event.target) || button.contains(event.target));
  };
}
