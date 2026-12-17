import { model } from './state-model.js';
import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { settleOpacity } from './document-raster.js';
import { openFile } from './file-import.js';
import { say } from './tool-settings.js';

let pending = false;

export async function dropImages(files: File[]) {
  if (pending) return;
  pending = true;
  const version = () =>
    [
      model.documentRevisions.generation,
      model.documentRevisions.revision,
      Boolean(shared.sharedEditor?.active),
    ] as const;
  const before = version();
  try {
    const path = '/paint/modules/file-drop.js';
    const module: typeof import('../engine/file-drop.js') = await import(path);
    await module.importDroppedFiles(files, before, {
      version,
      busy: () =>
        Boolean(input.gesture || model.loadingProject || shared.sharedHold || shared.sharedDocumentEdits.pending),
      blank: () => [
        model.layers,
        Boolean(model.compositionCorrection),
        (canvas) => Boolean(surfaces.rasterTransforms.record(canvas)),
      ],
      settleOpacity,
      ownerDocument: surfaces.stage.ownerDocument,
      openFile,
      say,
    });
  } catch {
    say('Could not import the dropped image.');
  } finally {
    pending = false;
  }
}
