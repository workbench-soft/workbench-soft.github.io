import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { value } from './tool-settings.js';
import { localPoint } from './viewport-render.js';
import { hasPointerOffset } from '../engine/axis-hover.js';
import type { Point } from './types.js';

export function updateAxisIndicator(hover: Point | null) {
  const g = input.gesture;
  const constrained =
    hover ||
    ((g?.constrained || hasPointerOffset(g?.pointerOffset)) &&
      g?.last &&
      (g.kind !== 'clone' || surfaces.cloneCursor.hidden));
  const position = hover ?? g?.last;
  const cursor = surfaces.axisCursor;
  cursor.hidden = !constrained || !position;
  if (cursor.hidden || !position) return;
  const p =
    g?.kind === 'pan'
      ? localPoint({ clientX: position.x, clientY: position.y })
      : { x: view.viewX + position.x * view.zoom, y: view.viewY + position.y * view.zoom };
  const width =
    hover && ['brush', 'pencil', 'eraser', 'clone', 'inpaint'].includes(input.tool)
      ? input.tool === 'pencil'
        ? Math.min(3, value('size'))
        : value('size')
      : g && 'width' in g
        ? g.width
        : 0;
  const diameter = Math.max(12, width * view.zoom);
  cursor.style.left = p.x + 'px';
  cursor.style.top = p.y + 'px';
  cursor.style.width = diameter + 'px';
  cursor.style.height = diameter + 'px';
}
