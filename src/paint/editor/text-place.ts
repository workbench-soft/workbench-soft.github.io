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
import { validText } from '../../../public/paint/modules/text-metadata.js';
import { insertLayer } from '../engine/layer-stack.js';
import { placeEditableText } from '../engine/text-placement.js';

export function placeText(p: Point) {
  placeEditableText(
    p,
    {
      message: () => advancedValue('textContent'),
      font: () => advancedValue('textFont'),
      color: () => toolValue('color'),
      size: () => value('size'),
      bold: () => advancedValue('textBold'),
      italic: () => advancedValue('textItalic'),
      opacity: () => value('opacity') / 100,
    },
    {
      blocked: () => !allowSharedTool('text'),
      focusText: () => requiredElement('textContent', HTMLTextAreaElement).focus(),
      validText,
      layerRoom,
      commit(metadata, name, opacity) {
        let accepted = false;
        changeLayers(() => {
          const item = {
            ...newLayer(name),
            canvas: textCanvas(metadata),
            text: metadata,
            opacity: opacity(),
          };
          model.layers = insertLayer(model.layers, model.activeId, item);
          model.activeId = item.id;
          accepted = true;
        }, 'add');
        // changeLayers owns history, selection cleanup and shared reservation.
        return accepted;
      },
      say,
    },
  );
}
