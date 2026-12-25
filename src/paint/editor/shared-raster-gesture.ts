import type { Bounds, DocumentSnapshot } from './types.js';
import { drawing } from './state-drawing.js';
import { shared } from './state-shared.js';
import { activeLayer } from './document-state.js';
import { prepareEdit } from './document-raster.js';
import { restore } from './document-restore.js';
import { say } from './tool-settings.js';
import { currentV3Editor } from './shared-v3-editor-loader.js';

import type { createV3RasterGestures } from '../engine/shared-v3-raster-gestures.js';

let handler: ReturnType<typeof createV3RasterGestures<DocumentSnapshot>> | undefined;
function gestures() {
  return (handler ??= currentV3Editor().createV3RasterGestures({
    commands: () => shared.sharedEditor.commands?.raster,
    active: activeLayer,
    prepare: prepareEdit,
    restore,
    say,
  }));
}
export function prepareRasterGesture() {
  // A stroke on text or on an object is a held document edit with complete pixels.
  if (shared.sharedDocumentEdits.pending) return prepareEdit;
  const commands = shared.sharedEditor?.commands?.raster;
  return commands ? gestures().prepare(commands) : prepareEdit;
}
export function publishRasterGesture(kind: string, before: DocumentSnapshot, region?: Bounds) {
  if (shared.sharedEditor?.commands?.raster) return gestures().publish(before, region);
  const after = activeLayer();
  drawing.publishRasterCommit(
    kind,
    before.layers.find((layer) => layer.id === after.id),
    after,
    region,
  );
}
