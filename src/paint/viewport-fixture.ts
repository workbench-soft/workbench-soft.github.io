import { afterEach, vi } from 'vitest';
import { input } from './editor/state-input';
import { view } from './editor/state-view';
import { initializeInputState } from './editor/input-state';
import { initializeViewportMotion } from './editor/viewport-motion';
import { initializeViewportSettings } from './editor/viewport-settings';
import { actualSize, fit, panTo, point, resizeViewport, setZoom, wheelNavigation } from './editor/viewport-navigation';
import type { ViewportWheelEvent } from './editor/viewport-wheel';
import { createTouchNavigation } from './engine/touch-navigation';
import { createTouchTracker } from './engine/pointer-input';
import { viewportFixtureSurfaces } from './viewport-fixture-surfaces';
import { viewportFixtureClock } from './viewport-fixture-clock';

vi.mock('./editor/smart-selection', () => ({ refreshSmartCursor() {} }));
vi.mock('./editor/pointer-indicators', () => ({ refreshCloneIndicators() {} }));
vi.mock('./editor/selection-state', () => ({ refreshSelectionHandles() {} }));
vi.mock('./editor/selection-preview', () => ({ refreshTransformFrame() {} }));
vi.mock('./editor/tool-settings', () => ({ say() {} }));

afterEach(() => {
  view.viewportMotion.stop();
  vi.unstubAllGlobals();
});

type Wheel = Omit<ViewportWheelEvent, 'ctrlKey' | 'metaKey' | 'shiftKey'> &
  Partial<Pick<ViewportWheelEvent, 'ctrlKey' | 'metaKey' | 'shiftKey'>>;

export function setup(reducedMotion = true) {
  const dom = viewportFixtureSurfaces(reducedMotion);
  const clock = viewportFixtureClock();
  initializeInputState();
  input.touches = createTouchTracker();
  input.hoverLock = { axis: null };
  view.navigation = createTouchNavigation(input.touches);
  initializeViewportSettings();
  initializeViewportMotion();
  fit();
  const api = {
    actualSize,
    fit,
    panTo,
    point,
    resizeViewport,
    setZoom,
    state: () => ({ zoom: view.zoom, viewX: view.viewX, viewY: view.viewY, fitMode: view.fitMode }),
    setWheelMode(mode: 'pan' | 'zoom') {
      view.wheelMode = mode;
    },
    setGesture(value: { kind: 'brush' } | null) {
      input.gesture = value
        ? {
            ...value,
            pointerId: 1,
            start: { x: 0, y: 0 },
            last: { x: 0, y: 0 },
            points: [],
            mode: 'add',
            pressure: 1,
            strength: 1,
            width: 4,
            color: '#000000',
            opacity: 1,
            feather: 0,
            filled: false,
          }
        : null;
    },
    wheelNavigation(event: Wheel, now: number) {
      wheelNavigation({ ctrlKey: false, metaKey: false, shiftKey: false, ...event }, now);
    },
  };
  return { api, ...dom, ...clock };
}
