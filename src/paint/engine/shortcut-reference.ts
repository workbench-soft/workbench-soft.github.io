type Shortcut = readonly [string, string];

type Names = Readonly<Record<string, string>>;

const fixedGroups: readonly (readonly [string, readonly Shortcut[]])[] = [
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
      ['Space + arrows', 'Pan canvas'],
      ['Arrows', 'Aim (drawing, retouch and selection tools)'],
      ['Enter', 'Click, or start and finish a drag at the target'],
      ['Shift + arrows', 'Aim by one pixel'],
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

function toolRows(toolNames: Names, toolShortcuts: Names): readonly Shortcut[] {
  const keys = ['q', 'v', ...Object.keys(toolShortcuts).filter((key) => key !== 'q' && key !== 'v')];
  return keys.map((key) => [key.toUpperCase(), toolNames[toolShortcuts[key]]] as const);
}

/** Loaded on demand so the reference table stays out of the startup editor bundle. */
export function renderShortcutReference(host: HTMLElement, toolNames: Names, toolShortcuts: Names) {
  if (host.childElementCount) return;
  const groups = [['Tools', toolRows(toolNames, toolShortcuts)] as const, ...fixedGroups];
  for (const [title, rows] of groups) {
    const heading = host.ownerDocument.createElement('h3');
    heading.textContent = title;
    const list = host.ownerDocument.createElement('dl');
    for (const [key, label] of rows) {
      const name = host.ownerDocument.createElement('dt');
      name.textContent = label;
      const value = host.ownerDocument.createElement('dd');
      const kbd = host.ownerDocument.createElement('kbd');
      kbd.textContent = key;
      value.append(kbd);
      list.append(name, value);
    }
    host.append(heading, list);
  }
}
