export type ModifierHint = ['shift' | 'alt' | 'command' | 'space', string, string];

export function modifierHints(t: string, altKey: string, commandKey: string, selection: boolean): ModifierHint[] {
  const hints: ModifierHint[] = [];
  if (t !== 'hand') hints.push(['shift', 'Shift', 'Lock cursor to 45°']);
  if (['wand', 'smart'].includes(t)) hints.push(['shift', 'Shift + click', 'Add to selection']);
  else if (['rect', 'ellipse', 'rectSelect', 'ellipseSelect'].includes(t))
    hints.push(['shift', 'Shift + drag', 'Equal sides']);
  else if (t === 'transform') hints.push(['shift', 'Shift + drag', 'Keep ratio / snap rotation']);
  else if (t === 'hand') hints.push(['shift', 'Shift + drag', 'Lock pan direction']);
  if (t === 'clone') hints.push(['alt', altKey + ' + click', 'Set anchor']);
  else if (t === 'healing') hints.push(['alt', altKey + ' + click', 'Set source']);
  else if (t !== 'inpaint') hints.push(['alt', altKey, 'Temporarily switch Move / previous tool']);
  if (['rect', 'ellipse', 'rectSelect', 'ellipseSelect'].includes(t))
    hints.push(['command', commandKey, 'Draw from center']);
  if (selection || ['wand', 'smart'].includes(t)) {
    hints.push(['shift', 'Shift', 'Resize proportionally']);
    hints.push(['command', commandKey, 'Resize from center']);
  }
  hints.push(['space', 'Space', 'Pan']);
  hints.push(['shift', 'Shift + wheel', 'Horizontal pan']);
  hints.push(['command', commandKey + ' + wheel', 'Zoom']);
  if (t === 'hand') hints.push(['shift', 'Shift + arrows', 'Pan faster']);
  if (t === 'transform') hints.push(['shift', 'Shift + arrows', 'Move 10 px']);
  return hints;
}
