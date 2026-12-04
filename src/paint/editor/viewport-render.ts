import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { view } from './state-view.js';
import { requiredElement } from './dom.js';
import { refreshSmartCursor } from './smart-selection.js';
import { refreshCloneIndicators } from './pointer-indicators.js';
import { refreshSelectionHandles } from './selection-state.js';
import { refreshTransformFrame } from './selection-preview.js';
import { advancedValue } from './advanced-values.js';
export { localPoint, viewCenter, constrainView } from './viewport-geometry.js';
export { changeRulers, addManualGuide, clearManualGuides } from './viewport-guides.js';

export function paintView() {
  const { sizeChanged, zoomChanged } = view.viewChanges(surfaces.image.width, surfaces.image.height, view.zoom);
  if (sizeChanged || zoomChanged) {
    const rasterSurface = requiredElement('rasterSurface', HTMLDivElement);
    if (sizeChanged) {
      rasterSurface.style.width = surfaces.image.width + 'px';
      rasterSurface.style.height = surfaces.image.height + 'px';
      ui.editorStatus.set('dimensions', surfaces.image.width + ' × ' + surfaces.image.height + ' px');
    }
    if (zoomChanged) {
      surfaces.stage.style.width = surfaces.image.width * view.zoom + 'px';
      surfaces.stage.style.height = surfaces.image.height * view.zoom + 'px';
      ui.viewportCommandPort?.setView(view.zoom, view.wheelMode);
      if (!ui.viewportCommandPort?.isReactOwned()) {
        const zoom = requiredElement('zoom', HTMLButtonElement);
        zoom.textContent = Math.round(view.zoom * 100) + '%';
        zoom.ariaLabel = zoom.textContent + ' zoom. Reset to actual size';
        requiredElement('minus', HTMLButtonElement).disabled = view.zoom <= 0.01;
        requiredElement('plus', HTMLButtonElement).disabled = view.zoom >= 8;
      }
      rasterSurface.style.transform = 'scale(' + view.zoom + ')';
      rasterSurface.dataset.pixels = String(view.zoom >= 4);
      surfaces.stage.dataset.enlarged = String(view.zoom >= 2);
    }
  }
  surfaces.stage.style.transform = 'translate3d(' + view.viewX + 'px, ' + view.viewY + 'px, 0)';
  refreshSmartCursor();
  refreshCloneIndicators();
  refreshSelectionHandles();
  refreshTransformFrame();
  surfaces.alignment.rulers(
    advancedValue('rulersEnabled'),
    view.viewX,
    view.viewY,
    view.zoom,
    surfaces.image.width,
    surfaces.image.height,
  );
  const guides = input.gesture?.kind === 'transform' ? input.gesture.snapGuides : null;
  surfaces.alignment.guides(advancedValue('guidesEnabled') ? guides : null, view.zoom);
  surfaces.manualGuides.render();
  shared.sharedPresence?.refresh();
}

export function scheduleView() {
  view.viewScheduler.schedule();
}

export function flushView() {
  view.viewScheduler.flush();
}
