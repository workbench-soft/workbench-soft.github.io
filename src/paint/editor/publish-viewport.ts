import { ui } from './state-ui.js';
import { view } from './state-view.js';
import { fitViewport, releaseNativeViewport, toggleWheelMode, zoomIn, zoomOut } from './viewport-controls.js';
import { actualSize } from './viewport-navigation.js';
import { publishViewportPort } from '../../../public/paint/modules/viewport-command-port.js';

export function initializePublishViewport() {
  ui.viewportCommandPort = publishViewportPort(
    document,
    { fit: fitViewport, zoomIn, zoomOut, actualSize, toggleWheelMode },
    view.zoom,
    view.wheelMode,
    releaseNativeViewport,
  );
}
