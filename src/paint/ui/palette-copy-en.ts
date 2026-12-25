/** Each tool has its label and its hint. The palette adds the shortcut to the hint. */
export const en = {
  palette: 'Painting tools',
  groups: { move: 'Move', drawing: 'Drawing', selection: 'Selection', shapes: 'Shapes', navigation: 'Navigation' },
  tools: {
    transform: ['Move', 'Move, resize and rotate layer'],
    brush: ['Brush', 'Brush'],
    pencil: ['Pencil', 'Pencil'],
    eraser: ['Eraser', 'Eraser'],
    fill: ['Fill', 'Fill'],
    eyedropper: ['Eyedropper', 'Eyedropper'],
    text: ['Text', 'Text'],
    clone: ['Clone stamp', 'Clone stamp: Alt/Option + click a source, then paint'],
    rectSelect: ['Rectangle', 'Rectangle selection'],
    ellipseSelect: ['Ellipse', 'Ellipse selection'],
    lasso: ['Lasso', 'Lasso'],
    wand: ['Magic wand', 'Magic wand'],
    smart: ['Smart select', 'Smart selection'],
    inpaint: ['Inpaint', 'Inpaint brush'],
    upscale: ['AI upscale', 'AI upscale image'],
    rect: ['Rectangle', 'Rectangle'],
    ellipse: ['Ellipse', 'Ellipse'],
    line: ['Line', 'Line'],
    arrow: ['Arrow', 'Arrow'],
    hand: ['Hand', 'Hand'],
  },
} as const;

export type PaletteTool = keyof typeof en.tools;
export type PaletteGroup = keyof typeof en.groups;
export type PaletteCopy = {
  palette: string;
  groups: Record<PaletteGroup, string>;
  tools: Record<PaletteTool, readonly [string, string]>;
};
