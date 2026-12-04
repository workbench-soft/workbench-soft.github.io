import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { constrainViewport, fitViewportGeometry, imagePoint, zoomViewport } from './engine/viewport-geometry';
import { createViewportMotion } from './engine/viewport-motion';
import { createViewChanges, createViewScheduler } from './engine/view-scheduler';
import { planWheelNavigation } from './engine/wheel-navigation';

export const engine = readFileSync(new URL('../../public/paint/editor-engine.js', import.meta.url), 'utf8');
const viewportCode = engine.slice(engine.indexOf('function localPoint(e)'), engine.indexOf('const altKey'));

export function setup(reducedMotion = true) {
  const frames = new Map<number, (time?: number) => void>();
  const stage = { style: {}, dataset: {} };
  const labels = {
    zoom: { textContent: '' },
    dimensions: { textContent: '' },
    rasterSurface: { style: {}, dataset: {} },
    minus: { disabled: false },
    plus: { disabled: false },
    rulersEnabled: { checked: false },
    guidesEnabled: { checked: false },
    addGuide: {},
    clearGuides: {},
  };
  const viewport = { clientWidth: 1200, clientHeight: 800, getBoundingClientRect: () => ({ left: 100, top: 50 }) };
  let frameId = 0;
  let time = 0;
  const api = runInNewContext(
    `
    let viewportCommandPort, sharedPresence;
    let zoom = 1, viewX = 0, viewY = 0, fitMode = true;
    let viewportWidth = 0, viewportHeight = 0;
    const viewChanges = createViewChanges();
    const viewScheduler = createViewScheduler(requestAnimationFrame, cancelAnimationFrame, paintView);
    let gesture = null, tool = 'brush', clonePointer = null;
    const navigation = { navigating: false, pinch: null };
    const touches = new Map();
    const hoverLock = { axis: null };
    let wheelMode = 'zoom', wheelAxis = null, lastWheelAt = -Infinity;
    const viewportMotion = createViewportMotion({
      request: requestAnimationFrame, cancel: cancelAnimationFrame, now: clock, reduced: () => reducedMotion,
      move: (dx, dy) => {
        const x = viewX, y = viewY;
        panTo(x + dx, y + dy, !gesture && !navigation.navigating);
        return { x: viewX - x, y: viewY - y };
      },
    });
    ${viewportCode}
    fit();
    ({ setZoom, panTo, fit, actualSize, point, wheelNavigation, resizeViewport, state: () => ({ zoom, viewX, viewY, fitMode }),
      setGesture: (value) => { gesture = value; }, setWheelMode: (value) => { wheelMode = value; } });
    `,
    {
      createViewportMotion,
      createViewChanges,
      createViewScheduler,
      planWheelNavigation,
      constrainViewport,
      fitViewportGeometry,
      imagePoint,
      zoomViewport,
      reducedMotion,
      clock: () => time,
      image: { width: 960, height: 600 },
      viewport,
      stage,
      $: (key: keyof typeof labels) => labels[key],
      editorStatus: { set: (key: 'dimensions', message: string) => (labels[key].textContent = message) },
      advancedValue: (key: 'rulersEnabled' | 'guidesEnabled') => labels[key].checked,
      refreshCloneIndicators: () => {},
      refreshSelectionHandles: () => {},
      refreshTransformFrame: () => {},
      refreshSmartCursor: () => {},
      alignment: { rulers: () => {}, guides: () => {} },
      manualGuides: { render: () => {} },
      requestAnimationFrame: (callback: (time?: number) => void) => {
        frames.set(++frameId, callback);
        return frameId;
      },
      cancelAnimationFrame: (id: number) => frames.delete(id),
      ResizeObserver: class {
        observe() {}
      },
    },
  );
  function step(ms = 16) {
    time += ms;
    const pending = [...frames.values()];
    frames.clear();
    for (const callback of pending) callback(time);
  }
  return { api, frames, stage, labels, viewport, step };
}
