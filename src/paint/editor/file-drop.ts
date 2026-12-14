import { model } from './state-model.js';
import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { settleOpacity } from './document-raster.js';
import { openFile } from './file-import.js';
import { say } from './tool-settings.js';
import { requestPaintView } from '../engine/paint-port-registry.js';
import { blankPixels, chooseDropMode, dropAsLayer, type DropMode } from './file-drop-policy.js';

let pending = false;

function busy() {
  return Boolean(input.gesture || model.loadingProject || shared.sharedHold || shared.sharedDocumentEdits.pending);
}

function isBlankDocument() {
  const [layer] = model.layers;
  if (
    model.layers.length !== 1 ||
    !layer.visible ||
    layer.locked ||
    layer.opacity !== 1 ||
    layer.blend !== 'source-over' ||
    layer.text ||
    layer.objectLayer ||
    layer.colorCorrection ||
    model.compositionCorrection ||
    surfaces.rasterTransforms.record(layer.canvas)
  )
    return false;
  const { width, height } = layer.canvas;
  const ctx = layer.canvas.getContext('2d');
  if (!ctx || !width || !height) return false;
  try {
    const transparent = ctx.getImageData(0, 0, 1, 1).data[3] === 0;
    for (let y = 0; y < height; y += 128) {
      if (!blankPixels(ctx.getImageData(0, y, width, Math.min(128, height - y)).data, transparent)) return false;
    }
    return true;
  } catch {
    return false;
  }
}

function requestDropMode(count: number): Promise<DropMode | null> {
  return new Promise((complete) => {
    if (requestPaintView(document, 'drop-image', { count, complete })) return;
    const answer = prompt('Import dropped image: enter 1 for New layer, 2 for Replace all.', '1');
    complete(answer === '1' ? 'layer' : answer === '2' ? 'replace' : null);
  });
}

export async function dropImages(files: File[]) {
  if (pending || busy() || !files.length) return;
  if (files.some((file) => !file.type.startsWith('image/'))) return say('Drop image files only.');
  const sharedActive = Boolean(shared.sharedEditor?.active);
  if (sharedActive && files.length > 1) return say('Drop one image at a time in shared projects.');
  pending = true;
  try {
    settleOpacity();
    const generation = model.documentRevisions.generation;
    const revision = model.documentRevisions.revision;
    const mode = await chooseDropMode(!sharedActive && isBlankDocument(), sharedActive, () =>
      requestDropMode(files.length),
    );
    if (
      !mode ||
      busy() ||
      generation !== model.documentRevisions.generation ||
      revision !== model.documentRevisions.revision ||
      sharedActive !== Boolean(shared.sharedEditor?.active)
    )
      return;
    for (const [index, file] of files.entries()) {
      if (busy() || !(await openFile(file, dropAsLayer(mode, index), true))) break;
    }
  } catch {
    say('Could not import the dropped image.');
  } finally {
    pending = false;
  }
}
