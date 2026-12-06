import type { TextMetadata } from '../engine/text-lifecycle.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { makeCanvas } from './surfaces.js';
import { allowSharedTool, beginSharedEdit } from './shared-access.js';
import { activeLayer, canEdit } from './document-state.js';
import { layerRoom, replaceActive } from './document-raster.js';
import { say, toolValue } from './tool-settings.js';
import { changeLayers } from './layer-actions.js';
import { newLayer } from './document-capture.js';
import { choose } from './tool-palette.js';
import { renderTextSurface, editTextLayer } from '../engine/text-lifecycle.js';
import { textFont } from '../engine/text-bounds.js';
import { requestEditorForm, textForm } from '../../../public/paint/modules/editor-forms.js';
import { validText } from '../../../public/paint/modules/text-metadata.js';
import { insertLayer } from '../engine/layer-stack.js';

export function textCanvas(metadata: TextMetadata) {
  return renderTextSurface(
    metadata,
    surfaces.image.width,
    surfaces.image.height,
    makeCanvas,
    textFont,
    surfaces.textBounds.remember,
  );
}

export async function editText(create: boolean) {
  if (!allowSharedTool('text') || !beginSharedEdit(create ? 'add' : 'result')) return;
  try {
    await editTextLayer(create, {
      busy: () => Boolean(input.gesture || model.loadingProject),
      canEdit,
      currentText: () => activeLayer().text ?? null,
      layerRoom,
      defaultText: () => ({
        value: '',
        font: 'sans-serif',
        size: 48,
        color: toolValue('color'),
        x: surfaces.image.width / 4,
        y: surfaces.image.height / 4,
        sx: 1,
        sy: 1,
      }),
      generation: () => model.documentRevisions.generation,
      activeId: () => model.activeId,
      request: (previous) => requestEditorForm(document, textForm(previous)),
      validText,
      commit(metadata, create) {
        changeLayers(
          () => {
            const canvas = textCanvas(metadata);
            if (create) {
              const item = { ...newLayer(metadata.value.trim().slice(0, 40)), canvas, text: metadata };
              model.layers = insertLayer(model.layers, model.activeId, item);
              model.activeId = item.id;
            } else replaceActive({ canvas, text: metadata });
          },
          create ? 'add' : 'result',
          true,
        );
      },
      chooseTransform: () => choose('transform'),
      say,
    });
  } finally {
    shared.sharedDocumentEdits.cancel();
  }
}
