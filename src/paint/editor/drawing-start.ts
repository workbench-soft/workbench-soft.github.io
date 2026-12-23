import type { Point, Axis, DocumentSnapshot } from './types.js';
import type { DrawingKind, SelectionKind } from './gesture-types.js';
import { isDrawingKind } from './gesture-kind.js';
import { assertCloneOffset } from './clone-offset.js';
import { drawing } from './state-drawing.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { allowSharedTool, beginSharedEdit, objectRasterEdit } from './shared-access.js';
import { toolValue, value } from './tool-settings.js';
import { refreshSelectionHandles } from './selection-state.js';
import { prepareEdit, replaceActive } from './document-raster.js';
import { activeLayer } from './document-state.js';
import { clearLayer, composite, freehandStroke } from './drawing-composite.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { sampleSharedPresence } from './tool-palette.js';
import { beginDrawingGesture } from '../engine/drawing-start.js';
import { clearEditableText } from '../engine/text-lifecycle.js';
import { prepareRasterGesture } from './shared-raster-gesture.js';
import { prepareRetouchTool } from './drawing-retouch.js';

export function startDrawing(p: Point, e: PointerEvent, axis: Axis | null, mode: string) {
  const kind = input.tool;
  if (!isDrawingKind(kind)) return;
  if (shared.sharedDocumentEdits.pending || !allowSharedTool(input.tool)) return;
  if (!prepareRetouchTool(kind)) return;
  const selection = input.selections.has(input.tool);
  if (!selection && objectRasterEdit() && !beginSharedEdit()) return;
  const prepare = selection ? prepareEdit : prepareRasterGesture();
  if (!prepare) return;
  beginDrawingGesture<HTMLCanvasElement, DocumentSnapshot, DrawingKind | SelectionKind>(
    kind,
    p,
    e,
    axis,
    mode,
    {
      size: value('size'),
      color: toolValue('color'),
      opacity: value('opacity') / 100,
      strength: value('strength') / 100,
      feather: value(input.tool === 'brush' ? 'brushFeather' : 'feather') / 100,
      filled: toolValue('filled'),
    },
    {
      width: surfaces.image.width,
      height: surfaces.image.height,
      isSelection: (kind) => input.selections.has(kind),
      isShape: (kind) => input.shapes.has(kind),
      setGesture: (next) => {
        input.gesture = next;
      },
      capture: (pointerId) => surfaces.stage.setPointerCapture(pointerId),
      refreshSelection: refreshSelectionHandles,
      prepareEdit: prepare,
      sourceCanvas: (state) => {
        const layer = state.layers.find((item) => item.id === model.activeId);
        if (!layer) throw new Error('The original drawing layer is missing.');
        return layer.canvas;
      },
      clearText: () => clearEditableText(activeLayer(), replaceActive),
      clearLayer,
      captureHealing() {
        if (!input.source) throw new Error('Choose a healing source before drawing.');
        const { x, y, offset } = input.source;
        return offset && toolValue('aligned') ? { x: p.x + offset.x, y: p.y + offset.y } : { x, y };
      },
      captureClone() {
        if (!input.source) throw new Error('Choose a clone source before drawing.');
        surfaces.sc.clearRect(0, 0, surfaces.snapshot.width, surfaces.snapshot.height);
        surfaces.sc.drawImage(activeLayer().canvas, 0, 0);
        return input.source;
      },
      refreshClone: refreshCloneIndicators,
      cloneDab: (point, gesture) => {
        assertCloneOffset(gesture);
        drawing.cloneDab(point, gesture);
      },
      freehandStroke,
      composite,
    },
  );
  sampleSharedPresence(p);
}
