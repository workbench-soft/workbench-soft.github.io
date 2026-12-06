import type { Point } from './types.js';
import { model } from './state-model.js';
import { allowSharedTool } from './shared-access.js';
import { advancedValue } from './properties.js';
import { requiredElement } from './dom.js';
import { say, toolValue, value } from './tool-settings.js';
import { layerRoom } from './document-raster.js';
import { changeLayers } from './layer-actions.js';
import { newLayer } from './document-capture.js';
import { textCanvas } from './text-edit.js';
import { clearMask } from './selection-state.js';
import { validText } from '../../../public/paint/modules/text-metadata.js';
import { insertLayer } from '../engine/layer-stack.js';

export function placeText(p: Point) {
  if (!allowSharedTool('text')) return;
  const message = advancedValue('textContent');
  if (!message.trim()) {
    requiredElement('textContent', HTMLTextAreaElement).focus();
    say('Type text in the properties panel first.');
    return;
  }
  const metadata = {
    value: message,
    font: advancedValue('textFont').trim() || 'sans-serif',
    color: toolValue('color'),
    x: p.x,
    y: p.y,
    sx: 1,
    sy: 1,
    size: value('size'),
    bold: advancedValue('textBold'),
    italic: advancedValue('textItalic'),
  };
  if (!validText(metadata) || !layerRoom()) return;
  changeLayers(() => {
    const item = {
      ...newLayer(message.trim().slice(0, 40)),
      canvas: textCanvas(metadata),
      text: metadata,
      opacity: value('opacity') / 100,
    };
    model.layers = insertLayer(model.layers, model.activeId, item);
    model.activeId = item.id;
  }, 'add');
  clearMask();
  say('Editable text layer created.');
}
