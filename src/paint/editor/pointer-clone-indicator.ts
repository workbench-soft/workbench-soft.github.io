import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { point } from './viewport-navigation.js';
import { placeCloneIndicator } from './pointer-modifiers.js';
import { advancedValue } from './properties.js';
import { value } from './tool-settings.js';
import type { Point } from './types.js';

export function updateCloneIndicator(hover: Point | null, panning: boolean) {
  const { cloneCursor: cursor, cloneAnchor: anchor } = surfaces;
  const g = input.gesture;
  const active = ['clone', 'healing'].includes(input.tool);
  const source = input.tool === 'healing' ? input.healingSource : input.source;
  const picking = active && (input.sampling || (input.altHeld && input.altReturnTool === null)) && !g;
  ui.toolPalettePort?.update(input.tool, picking);
  if (ui.cloneButton?.isConnected && ui.cloneButton.dataset.sampling !== String(picking))
    ui.cloneButton.dataset.sampling = String(picking);
  cursor.dataset.sampling = String(picking);
  const raw =
    input.clonePointer && (active || (input.tool === 'inpaint' && advancedValue('inpaintMaskMode') !== 'move'))
      ? point(input.clonePointer)
      : null;
  const brush = g && (g.kind === 'clone' || g.kind === 'healing' || g.kind === 'inpaintBrush') ? g : null;
  const p = raw && brush ? brush.last : (hover ?? raw);
  const inside = p && p.x >= 0 && p.y >= 0 && p.x < surfaces.image.width && p.y < surfaces.image.height;
  cursor.hidden = !inside || panning || !!hover;
  anchor.hidden = !active || !source;
  const diameter = brush ? brush.width : value('size');
  if (p && !cursor.hidden) placeCloneIndicator(cursor, p, diameter);
  if (!anchor.hidden && source) {
    const sample = p && ['clone', 'healing'].includes(g?.kind ?? '') && g.offset ? { x: p.x + g.offset.x, y: p.y + g.offset.y } : source;
    placeCloneIndicator(anchor, sample, diameter);
  }
}
