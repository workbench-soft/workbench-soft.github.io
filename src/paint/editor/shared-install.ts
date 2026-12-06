import type { DocumentSnapshot, LocalSnapshot } from './types';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { view } from './state-view.js';
import { createSharedReadinessPorts } from './shared-readiness-ports.js';
import { createSharedLocalPorts } from './shared-local-ports.js';
import { createSharedProjectionPorts } from './shared-projection-ports.js';
import { createSharedGuardPorts } from './shared-guard-ports.js';
import { createSharedEditorBinding } from '../engine/shared-editor-binding.js';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { createSharedPresenceSurface } from '../engine/shared-presence-surface.js';

export function initializeSharedInstall() {
  shared.sharedEditor = createSharedEditorBinding<LocalSnapshot, DocumentSnapshot>({
    ...createSharedReadinessPorts(),
    ...createSharedLocalPorts(),
    ...createSharedProjectionPorts(),
    ...createSharedGuardPorts(),
  });
  registerPaintPort(document, 'collaboration-editor', shared.sharedEditor.port);
  shared.sharedPresence = createSharedPresenceSurface({
    viewport: surfaces.viewport,
    view: () => ({
      x: view.viewX,
      y: view.viewY,
      zoom: view.zoom,
      width: surfaces.image.width,
      height: surfaces.image.height,
    }),
    request: requestAnimationFrame,
    cancel: cancelAnimationFrame,
  });
  registerPaintPort(document, 'collaboration-presence', shared.sharedPresence.port);
}
