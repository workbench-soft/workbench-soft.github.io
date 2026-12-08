import type { Point } from './types.js';
import type { Layer, DocumentSnapshot } from './types.js';
import { context2D } from './dom.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { allowSharedTool, beginSharedEdit, objectRasterEdit } from './shared-access.js';
import { say, toolValue, value } from './tool-settings.js';
import { activeLayer, canEdit } from './document-state.js';
import { capture } from './project-open.js';
import { prepareEdit, renderDocument, replaceActive } from './document-raster.js';
import { clearLayer, composite } from './drawing-composite.js';
import { remember } from './document-reset.js';
import { renderLayers } from './layer-presentation.js';
import { runPointTool } from '../engine/point-tool.js';
import { sampledColor, fillPatch } from '../engine/paint-fill.js';
import { clearEditableText } from '../engine/text-lifecycle.js';
import { prepareRasterGesture, publishRasterGesture } from './shared-raster-gesture.js';

export function applyPointTool(p: Point) {
  if (shared.sharedDocumentEdits.pending || !allowSharedTool(input.tool)) return;
  if (input.tool === 'fill' && objectRasterEdit() && !beginSharedEdit()) return;
  const prepare = input.tool === 'fill' ? prepareRasterGesture() : prepareEdit;
  if (!prepare) return;
  runPointTool<Layer, DocumentSnapshot>(
    { tool: input.tool, x: p.x, y: p.y, width: surfaces.image.width, height: surfaces.image.height },
    {
      sample: (x, y) => surfaces.displayCtx.getImageData(x, y, 1, 1).data,
      sampledColor,
      setColor: (color) => ui.toolSettingsPort.apply('color', color),
      say,
      canEdit,
      pixels: () => capture().data,
      settings: () => ({
        tolerance: value('tolerance'),
        contiguous: toolValue('contiguous'),
        color: toolValue('color'),
        opacity: value('opacity') / 100,
        selection: input.selected ? input.selectionBounds : null,
      }),
      selection: (b) => surfaces.mc.getImageData(b.x, b.y, b.w, b.h).data,
      fill: fillPatch,
      activeLayer,
      prepare,
      clearText: () => clearEditableText(activeLayer(), replaceActive),
      clearStroke: clearLayer,
      draw({ bounds, pixels }) {
        surfaces.lc.putImageData(new ImageData(pixels, bounds.w, bounds.h), bounds.x, bounds.y);
      },
      composite: (original, opacity, bounds) => composite(original.canvas, false, opacity, bounds),
      originalPixels: (original, b) => context2D(original.canvas).getImageData(b.x, b.y, b.w, b.h).data,
      currentPixels: (b) => model.ctx.getImageData(b.x, b.y, b.w, b.h).data,
      restoreLayer: replaceActive,
      renderDocument,
      remember,
      renderLayers,
      publish(before, bounds) {
        if (shared.sharedDocumentEdits.published(before)) return;
        publishRasterGesture('fill', before, bounds);
      },
    },
  );
  shared.sharedDocumentEdits.cancel();
  shared.sharedEditor?.flush();
}
