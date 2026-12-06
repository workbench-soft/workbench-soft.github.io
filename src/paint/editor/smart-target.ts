import type { Point } from './types.js';
import { input } from './state-input.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { requiredElement } from './dom.js';
import { setAdvancedField } from './properties.js';
import { maskMode } from './selection-state.js';
import { say } from './tool-settings.js';
import { panTo } from './viewport-navigation.js';
import { smartSelect } from './smart-selection.js';
import { smartKeyboardTarget } from '../engine/smart-keyboard.js';

export function refreshSmartCursor() {
  const cursor = requiredElement('smartCursor', HTMLDivElement);
  const point = input.smartKeyboardPoint;
  cursor.hidden = input.tool !== 'smart' || !point || document.activeElement !== surfaces.stage;
  if (cursor.hidden || !point) return;
  cursor.style.left = point.x * view.zoom + 'px';
  cursor.style.top = point.y * view.zoom + 'px';
}

export function setSmartTarget(point: Point) {
  input.smartKeyboardPoint = point;
  setAdvancedField('smartX', { value: String(point.x) });
  setAdvancedField('smartY', { value: String(point.y) });
  refreshSmartCursor();
}

export function smartKeyboard(event: KeyboardEvent) {
  const target = smartKeyboardTarget(event, {
    tool: input.tool,
    canvas: event.target === surfaces.stage,
    busy: Boolean(input.space || input.gesture || input.touches.size),
    point: input.smartKeyboardPoint,
    width: surfaces.image.width,
    height: surfaces.image.height,
    zoom: view.zoom,
    view: { x: view.viewX, y: view.viewY },
    viewport: { width: view.viewportWidth, height: view.viewportHeight },
  });
  if (!target) return false;
  event.preventDefault();
  setSmartTarget(target.point);
  if (target.select) smartSelect(target.point, maskMode(event));
  if (target.announce) say('Target: ' + target.point.x + ', ' + target.point.y + ' pixels. Enter selects.');
  if (target.pan) panTo(target.pan.x, target.pan.y);
  return true;
}
