export const toolNames: Record<string, string> = {
  brush: 'Brush',
  inpaint: 'Inpaint',
  pencil: 'Pencil',
  fill: 'Fill',
  eyedropper: 'Eyedropper',
  eraser: 'Eraser',
  clone: 'Clone stamp',
  text: 'Text',
  rectSelect: 'Rectangle selection',
  ellipseSelect: 'Ellipse selection',
  lasso: 'Lasso',
  wand: 'Magic wand',
  rect: 'Rectangle',
  ellipse: 'Ellipse',
  line: 'Line',
  arrow: 'Arrow',
  hand: 'Hand',
  smart: 'Smart selection',
  transform: 'Move, resize and rotate',
  smudge: 'Smudge',
  spotHealing: 'Spot healing',
  healing: 'Healing brush',
  smoothing: 'Skin smoothing',
  dodge: 'Dodge',
  burn: 'Burn',
};

export const toolShortcuts: Record<string, string> = {
  b: 'brush',
  i: 'inpaint',
  p: 'pencil',
  g: 'fill',
  o: 'eyedropper',
  e: 'eraser',
  c: 'clone',
  t: 'text',
  m: 'rectSelect',
  l: 'lasso',
  w: 'wand',
  h: 'hand',
  q: 'smart',
  v: 'transform',
};

const guides: Record<string, string> = {
  fill: 'Click to fill matching pixels on the active layer. Adjust tolerance, contiguous mode and opacity.',
  eyedropper: 'Click a visible color to sample it from the composited image.',
  inpaint:
    'Paint an editable mask. Add, erase or move it; drag corners to resize. Enter a prompt in the floating window.',
  text: 'Type text, choose font, size and color, then click the image to create an editable text layer.',
  clone:
    'Alt/Option + click or select Set anchor and tap the source. Drag over the destination. Feather softens edges.',
  smart: 'Click a letter, logo or object for fast local selection. Choose AI for complex photos.',
  transform:
    'Drag the selected object or layer. Corners resize; the round handle rotates. Arrows move; Ctrl+arrows resize; brackets rotate.',
  wand: 'Click a color to select similar pixels. Adjust tolerance to refine. Choose Add or Subtract in Mode.',
  hand: 'Drag to pan, or hold Space or the middle mouse button. Pinch to zoom; Ctrl/Command+0 fits the image.',
  eraser: 'Drag to erase pixels to transparency. Hold Shift to lock direction.',
  brush: 'Drag to paint. Feather softens the edges. Shift locks direction; Space pans.',
};

export function toolGuide(tool: string, selection: boolean, shape: boolean) {
  if (guides[tool]) return guides[tool];
  if (selection)
    return 'Drag to select. Shift constrains; Ctrl centers. Gold corners resize selected pixels. Choose Add or Subtract in Mode.';
  if (shape) return 'Drag to draw. Shift locks to 45° or equal sides; Ctrl draws from the center.';
  return 'Drag on the canvas to draw. Hold Shift to lock direction or Space to pan.';
}

export function toolStatus(tool: string, selection: boolean, shape: boolean) {
  if (tool === 'fill' || tool === 'eyedropper') return guides[tool];
  if (tool === 'inpaint') return 'Paint the area to regenerate. Adjust mask mode and feather in the properties.';
  if (tool === 'clone') return 'Set an anchor with Alt/Option + click or Set anchor, then paint to copy pixels.';
  if (tool === 'transform') return 'Click or drag a layer. Turn off Auto-select to keep the current layer.';
  if (tool === 'smart') return 'Click an object to select it. Fast mode needs no model download.';
  if (tool === 'wand') return 'Click a color to select similar pixels.';
  if (selection) return 'Drag to select. Shift constrains; Ctrl centers. Gold corners resize.';
  return 'Drag to ' + (shape ? 'draw a shape.' : 'paint.');
}

export function canvasLabel(tool: string) {
  if (tool === 'inpaint') return 'Image editing area. Paint a mask; use the properties to erase, move or clear it.';
  if (tool === 'smart')
    return 'Image editing area. Smart selection: arrow keys move the target, Enter selects, Escape cancels.';
  if (tool === 'transform')
    return 'Image editing area. Move: arrows; Shift for 10 pixels; Ctrl or Command plus arrows resize; brackets rotate.';
  return 'Image editing area. Scroll to zoom; Space or middle mouse drag to pan.';
}

/** Says what a tool that copies from a source waits for. */
export function sourceMessage(sampling: boolean, source: boolean) {
  if (sampling) return 'Sampling mode · click the source on the image';
  return source ? 'Source set · drag to clone, or sample again' : 'No source yet · sample a point first';
}
