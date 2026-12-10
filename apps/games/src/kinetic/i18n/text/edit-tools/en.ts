/** English text for `edit-tools-copy.ts`; it fixes the shape of every other language. */
const en = {
  rotateLeft: 'Rotate left 15°',
  rotateRight: 'Rotate right 15°',
  gridSnap: 'Grid snap',
  off: 'Off',
  gearSnap: 'Gear / rack snap',
  gearTitle: 'Nearby gear and rack spacing takes priority over the grid.',
  gearHelp: 'Align nearby gears or racks; connect them separately.',
  selected: {
    one: '{n} part selected',
    few: '{n} parts selected',
    many: '{n} parts selected',
    other: '{n} parts selected',
  },
  primaryNamed: 'Primary: {name}',
  primary: 'Primary',
  selectAll: 'Select all editable',
  clearSelection: 'Clear selection',
  selectMultiple: 'Select multiple parts',
  partsInSelection: 'Parts in selection',
  groupHelp:
    'Move, copy, duplicate or delete the selected parts together. Select one part to rotate, change settings or edit connections. Properties below describe the primary part.',
};

export type EditToolsText = typeof en;
export default en;
