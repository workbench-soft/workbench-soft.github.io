import { input } from './state-input.js';
import { view } from './state-view.js';
import { panTo } from './viewport-navigation.js';
import { createViewportMotion } from '../engine/viewport-motion.js';

export function initializeViewportMotion() {
  view.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  view.viewportMotion = createViewportMotion({
    request: (callback) => requestAnimationFrame(callback),
    cancel: (frame) => cancelAnimationFrame(frame),
    now: () => performance.now(),
    reduced: () => view.reducedMotion.matches,
    move: (dx, dy) => {
      const x = view.viewX,
        y = view.viewY;
      panTo(x + dx, y + dy, !input.gesture && !view.navigation.navigating);
      return { x: view.viewX - x, y: view.viewY - y };
    },
  });
  document.addEventListener('pointerdown', () => view.viewportMotion.stop(), true);
}
