import type { SharedV3RasterCommands } from '../collaboration/editor-port';
import type { Bounds, DocumentSnapshot } from './types.js';
import { createRegionPatch } from '../../../public/paint/modules/collaboration-region.js';
import { drawing } from './state-drawing.js';
import { shared } from './state-shared.js';
import { activeLayer } from './document-state.js';
import { prepareEdit } from './document-raster.js';
import { restore } from './document-restore.js';
import { say } from './tool-settings.js';

const drafts = new WeakMap<
  DocumentSnapshot,
  { commands: SharedV3RasterCommands; stamp: NonNullable<ReturnType<SharedV3RasterCommands['capture']>> }
>();

// Capture the revision before Canvas copy-on-write. Only the explicitly
// negotiated v3 editor uses this path; local and v1/v2 drawing stay unchanged.
export function prepareRasterGesture() {
  const commands = shared.sharedEditor?.commands?.raster;
  if (!commands) return prepareEdit;
  const stamp = commands.capture(activeLayer().layerKey);
  if (!stamp) {
    say('Wait for shared changes to save, or select a visible unlocked raster layer.');
    return null;
  }
  return () => {
    const before = prepareEdit();
    drafts.set(before, { commands, stamp });
    return before;
  };
}

export function publishRasterGesture(kind: string, before: DocumentSnapshot, region?: Bounds) {
  const after = activeLayer();
  const previous = before.layers.find((layer) => layer.id === after.id);
  const held = drafts.get(before);
  if (!held) {
    drawing.publishRasterCommit(kind, previous, after, region);
    return;
  }
  drafts.delete(before);
  let patch: ReturnType<typeof createRegionPatch> | undefined;
  try {
    if (!previous || previous.layerKey !== held.stamp.layerId || after.layerKey !== held.stamp.layerId)
      throw new Error('The shared drawing layer changed.');
    if (region?.w && region.h) {
      const { x, y, w, h } = region;
      patch = createRegionPatch(
        previous.canvas.getContext('2d')!.getImageData(x, y, w, h).data,
        after.canvas.getContext('2d')!.getImageData(x, y, w, h).data,
        after.canvas.width,
        after.canvas.height,
        region,
      );
    }
  } catch {
    say('The shared stroke could not be captured. Draw it again.');
  } finally {
    // Never leave an unconfirmed surface installed. The journal and receiver
    // own all durable raster pixels, including recovery after a lost response.
    restore(before);
  }
  if (!patch?.runs.length || shared.sharedEditor.commands?.raster !== held.commands) return;
  say('Saving shared stroke...');
  void held.commands.commit({ ...held.stamp, patch }).then(
    () => say('Shared stroke saved.'),
    () => say('The stroke could not be confirmed. Check the shared project status before continuing.'),
  );
}
