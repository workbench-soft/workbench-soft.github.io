import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { point } from './viewport-navigation.js';
import { placeCloneIndicator } from './pointer-modifiers.js';
import { advancedValue } from './properties.js';
import { toolValue, value } from './tool-settings.js';
import type { Point } from './types.js';
import { sourceTool } from '../engine/gesture-start-routing.js';

export function updateCloneIndicator(hover: Point | null, panning: boolean) {
  const { cloneCursor: cursor, cloneAnchor: anchor } = surfaces;
  const g = input.gesture;
  const active = sourceTool(input.tool);
  const picking = active && (input.sampling || (input.altHeld && input.altReturnTool === null)) && !g;
  ui.toolPalettePort?.update(input.tool, picking);
  if (ui.cloneButton?.isConnected && ui.cloneButton.dataset.sampling !== String(picking))
    ui.cloneButton.dataset.sampling = String(picking);
  cursor.dataset.sampling = String(picking);
  const raw =
    input.clonePointer && (active || (input.tool === 'inpaint' && advancedValue('inpaintMaskMode') !== 'move'))
      ? point(input.clonePointer)
      : null;
  const brush = g && (g.kind === 'clone' || g.kind === 'inpaintBrush') ? g : null;
  const p = raw && brush ? brush.last : (hover ?? raw);
  const inside = p && p.x >= 0 && p.y >= 0 && p.x < surfaces.image.width && p.y < surfaces.image.height;
  cursor.hidden = !inside || panning || !!hover;
  anchor.hidden = !active || !input.source;
  const diameter = brush ? brush.width : value('size');
  if (p && !cursor.hidden) placeCloneIndicator(cursor, p, diameter);
  if (!anchor.hidden && input.source) {
    const stroke = g?.kind === 'clone' || g?.kind === 'healing' ? g : null;
    const offset = stroke ? stroke.offset : toolValue('aligned') ? input.source.offset : undefined;
    const sample = p && offset ? { x: p.x + offset.x, y: p.y + offset.y } : input.source;
    placeCloneIndicator(anchor, sample, diameter);
  }
}
