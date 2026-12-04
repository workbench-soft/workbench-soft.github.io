import { view } from './state-view.js';
import { paintView } from './viewport-render.js';
import { createViewChanges, createViewScheduler } from '../engine/view-scheduler.js';

export function initializeViewportSettings() {
  view.viewportWidth = 0;
  view.viewportHeight = 0;
  view.viewChanges = createViewChanges();
  view.viewScheduler = createViewScheduler(requestAnimationFrame, cancelAnimationFrame, paintView);
  view.wheelMode = 'zoom';
  view.wheelAxis = null;
  view.lastWheelAt = -Infinity;
  try {
    if (localStorage.getItem('paint-wheel-mode') === 'pan') view.wheelMode = 'pan';
  } catch {
    // The editor also works when browser storage is unavailable.
  }
}
