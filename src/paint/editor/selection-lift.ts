import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { activeLayer, canEdit, makeProjectId } from './document-state.js';
import { layerRoom, prepareEdit, renderDocument, replaceActive } from './document-raster.js';
import { advancedValue } from './properties.js';
import { makeCanvas } from './surfaces.js';
import { bindActive, documentState, newLayer } from './document-capture.js';
import { resetCloneState, restore } from './document-restore.js';
import { beginSharedEdit } from './shared-access.js';
import { say } from './tool-settings.js';
import { remember } from './document-reset.js';
import { clearMask } from './selection-state.js';
import { renderLayers } from './layer-presentation.js';
import { choose } from './tool-palette.js';
import { extractSelectionLayer } from '../engine/selection-extraction.js';
import { extractSmartObject } from '../../../public/paint/modules/smart-object-extraction.js';
import { extractManualObject } from '../../../public/paint/modules/selection-move.js';
import { fillSelectionPixels } from '../../../public/paint/modules/layer-operations.js';
import { insertLayer } from '../engine/layer-stack.js';
import { context2D } from './dom.js';

export function extractSelection(cut: boolean) {
  if (!input.selected || !input.selectionBounds || !canEdit() || !layerRoom()) return null;
  return extractSelectionLayer(
    cut,
    input.smartSelectionLayer === model.activeId,
    cut && advancedValue('liftFill'),
    input.selectionBounds,
    activeLayer(),
    {
      extractSmart: (canvas, bounds) => extractSmartObject(canvas, surfaces.mask, bounds, makeCanvas),
      extractManual: (canvas, bounds, cut) => extractManualObject(canvas, surfaces.mask, bounds, makeCanvas, cut),
      prepareEdit,
      documentState,
      makeProjectId,
      newLayer,
      writeObject(canvas, pixels, w, h, x, y) {
        context2D(canvas).putImageData(new ImageData(pixels, w, h), x, y);
      },
      fillPixels: (pixels, coverage) => fillSelectionPixels(pixels, coverage, advancedValue('liftColor')),
      writeBackground: (pixels, x, y) => model.ctx.putImageData(pixels, x, y),
      replaceActive,
      insertAndActivate(item) {
        model.layers = insertLayer(model.layers, model.activeId, item);
        model.activeId = item.id;
        bindActive();
      },
      resetClone: resetCloneState,
    },
  );
}

export function liftSelection(cut: boolean) {
  if (input.gesture || model.loadingProject) return;
  if (!beginSharedEdit()) return;
  const before = documentState();
  let extracted;
  try {
    extracted = extractSelection(cut);
  } catch (error) {
    restore(before);
    shared.sharedDocumentEdits.cancel();
    say('Could not extract object: ' + (error instanceof Error ? error.message : 'Unknown extraction error.'));
    return;
  }
  if (!extracted) {
    shared.sharedDocumentEdits.cancel();
    say('Select visible pixels on an unlocked layer first.');
    return;
  }
  remember(extracted.before);
  clearMask();
  renderDocument();
  renderLayers();
  choose('transform');
  say(cut ? 'Object lifted and background repaired. Drag to move.' : 'Object copied to its own layer.');
}
