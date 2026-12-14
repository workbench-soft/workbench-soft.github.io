import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { documentState, markSaved } from './document-capture.js';
import { remember, resetCanvas } from './document-reset.js';
import { makeCanvas } from './surfaces.js';
import { importCanvasContext } from '../engine/import-canvas.js';
import { startRecent } from './recovery-lifecycle.js';
import { say } from './tool-settings.js';
import { retainedPngs } from '../engine/project-retained-png.js';
import type { prepareImportArchive } from '../engine/image-import.js';

export async function preserveDropRecent() {
  if (
    recovery.originalState &&
    recovery.recoveryReady &&
    recovery.recoveryView.getSnapshot().enabled &&
    !(await recovery.flushRecovery(true))
  ) {
    say('Could not save the current Recent project. Save it before replacing.');
    return false;
  }
  return true;
}

export function replaceImportedDocument(
  image: HTMLImageElement,
  width: number,
  height: number,
  name: string,
  retainedPng: Awaited<ReturnType<typeof prepareImportArchive>>,
  keepHistory: boolean,
) {
  const before = keepHistory ? documentState() : null;
  const past = keepHistory ? model.history.past.slice() : [];
  const canvas = makeCanvas();
  canvas.width = width;
  canvas.height = height;
  try {
    importCanvasContext(canvas).drawImage(image, 0, 0);
  } catch (error) {
    canvas.width = canvas.height = 0;
    throw error;
  }
  if (retainedPng) retainedPngs.set(canvas, retainedPng);
  resetCanvas(width, height, canvas);
  startRecent(name);
  if (before) {
    model.history.replace(past, []);
    if (before.width !== width || before.height !== height) model.resizeHistory.add(before);
    remember(before);
    markSaved();
  }
  // Recent owns its own retry feedback; this is not an autosave failure.
  void recovery.refreshRecoveryDrafts().catch(() => {});
}
