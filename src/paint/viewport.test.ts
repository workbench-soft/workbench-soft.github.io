import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
const viewportCode = html.slice(html.indexOf('      function localPoint(e)'), html.indexOf('      const altKey'));

function setup() {
  const frames = new Map<number, () => void>();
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
  const api = runInNewContext(
    `
    let zoom = 1, viewX = 0, viewY = 0, viewFrame = 0, fitMode = true;
    let viewportWidth = 0, viewportHeight = 0, renderedZoom = 0, renderedWidth = 0, renderedHeight = 0;
    let gesture = null, touchNavigation = false, pinch = null, tool = 'brush', clonePointer = null;
    const touches = new Map();
    const hoverLock = { axis: null };
    let wheelMode = 'zoom', wheelAxis = null, lastWheelAt = -Infinity;
    ${viewportCode}
    fit();
    ({ setZoom, panTo, fit, actualSize, point, wheelNavigation, resizeViewport, state: () => ({ zoom, viewX, viewY, fitMode }),
      setGesture: (value) => { gesture = value; }, setWheelMode: (value) => { wheelMode = value; } });
    `,
    {
      image: { width: 960, height: 600 },
      viewport,
      stage,
      $: (key: keyof typeof labels) => labels[key],
      refreshCloneIndicators: () => {},
      refreshSelectionHandles: () => {},
      refreshTransformFrame: () => {},
      refreshSmartCursor: () => {},
      alignment: { rulers: () => {}, guides: () => {} },
      manualGuides: { render: () => {} },
      requestAnimationFrame: (callback: () => void) => {
        frames.set(++frameId, callback);
        return frameId;
      },
      cancelAnimationFrame: (id: number) => frames.delete(id),
      ResizeObserver: class {
        observe() {}
      },
    },
  );
  return { api, frames, stage, labels, viewport };
}

describe('Paint viewport', () => {
  it('fits and centers the document, and allows panning even at fit size', () => {
    const { api } = setup();
    expect(api.state()).toEqual({ zoom: 1, viewX: 120, viewY: 100, fitMode: true });
    api.panTo(200, 180);
    expect(api.state()).toEqual({ zoom: 1, viewX: 200, viewY: 180, fitMode: false });
    api.fit();
    expect(api.state().viewX).toBe(120);
  });

  it('reserves ruler space when fitting and centers the document in the remaining area', () => {
    const { api, labels } = setup();
    labels.rulersEnabled.checked = true;
    api.fit();
    expect(api.state()).toEqual({ zoom: 1, viewX: 132, viewY: 112, fitMode: true });
  });

  it('keeps the same image pixel under the pointer through zoom and pinch translation', () => {
    const { api } = setup();
    const anchor = { x: 410, y: 320 };
    const before = api.point({ clientX: 510, clientY: 370 });
    api.setZoom(2, anchor);
    expect(api.point({ clientX: 510, clientY: 370 })).toEqual(before);
    api.setZoom(2.5, anchor, { x: 440, y: 350 });
    expect(api.point({ clientX: 540, clientY: 400 })).toEqual(before);
  });

  it('coalesces pan events into one frame and leaves canvas sizing unchanged', () => {
    const { api, frames, stage } = setup();
    api.panTo(200, 150);
    api.panTo(210, 160);
    api.panTo(220, 170);
    expect(frames.size).toBe(1);
    for (const callback of frames.values()) callback();
    expect(stage.style).toMatchObject({ width: '960px', height: '600px', transform: 'translate3d(220px, 170px, 0)' });
  });

  it('keeps the raster layout at the native image size at 800% zoom', () => {
    const { api, frames, labels, stage } = setup();
    api.setZoom(8);
    for (const callback of frames.values()) callback();
    expect(stage.style).toMatchObject({ width: '7680px', height: '4800px' });
    expect(labels.rasterSurface.style).toMatchObject({ width: '960px', height: '600px', transform: 'scale(8)' });
    expect(labels.rasterSurface.dataset).toEqual({ pixels: 'true' });
    expect(labels.plus.disabled).toBe(true);
  });

  it('keeps a diagonal wheel gesture in the same mode until the next gesture', () => {
    const { api } = setup();
    const wheel = { clientX: 510, clientY: 370, deltaMode: 0 };
    api.wheelNavigation({ ...wheel, deltaX: 0, deltaY: -100 }, 0);
    const z = api.state().zoom;
    api.wheelNavigation({ ...wheel, deltaX: 20, deltaY: -5 }, 20);
    expect(api.state().zoom).toBeGreaterThan(z);
    const before = api.state();
    api.wheelNavigation({ ...wheel, deltaX: 20, deltaY: 2 }, 250);
    expect(api.state().zoom).toBe(before.zoom);
    expect(api.state().viewX).toBeCloseTo(before.viewX - 20);
  });

  it('supports trackpad scrolling and modifier zoom around the cursor', () => {
    const { api } = setup();
    const wheel = { clientX: 510, clientY: 370, deltaMode: 0, deltaX: 0, deltaY: -40 };
    api.setWheelMode('pan');
    api.wheelNavigation(wheel, 0);
    expect(api.state()).toMatchObject({ zoom: 1, viewY: 140 });
    const before = api.point(wheel);
    api.wheelNavigation({ ...wheel, ctrlKey: true }, 20);
    expect(api.state().zoom).toBeGreaterThan(1);
    expect(api.point(wheel).x).toBeCloseTo(before.x);
    expect(api.point(wheel).y).toBeCloseTo(before.y);
  });

  it('defers resize during painting and preserves the view center in actual-size mode', () => {
    const { api, viewport } = setup();
    api.actualSize();
    expect(api.state().fitMode).toBe(false);
    api.setGesture({ kind: 'brush' });
    viewport.clientWidth = 800;
    api.resizeViewport();
    expect(api.state().viewX).toBe(120);
    api.setGesture(null);
    api.resizeViewport();
    expect(api.state()).toMatchObject({ zoom: 1, viewX: -80 });
  });

  it('does not change zoom during an active painting gesture', () => {
    const { api } = setup();
    api.setGesture({ kind: 'brush' });
    api.setZoom(4);
    expect(api.state().zoom).toBe(1);
  });
});

describe('Paint viewport overlays and touch routing', () => {
  it('positions transform controls in screen coordinates without repainting a canvas', () => {
    const frame = { hidden: true, style: {} };
    const code = html.slice(
      html.indexOf('      function refreshTransformFrame()'),
      html.indexOf('      function renderOverlay()'),
    );
    const api = runInNewContext(
      `
      let tool = 'transform', zoom = 1, gesture = null, touchNavigation = false, selected = false;
      const selectionBounds = null;
      const transformBounds = { x: 10, y: 20, w: 60, h: 30 };
      ${code}
      ({ refreshTransformFrame, setZoom: (value) => { zoom = value; },
        setNavigation: (value) => { touchNavigation = value; } });
      `,
      { $: () => frame },
    );
    api.refreshTransformFrame();
    expect(frame).toMatchObject({ hidden: false, style: { left: '10px', top: '20px', width: '60px', height: '30px' } });
    api.setZoom(8);
    api.refreshTransformFrame();
    expect(frame).toMatchObject({
      hidden: false,
      style: { left: '80px', top: '160px', width: '480px', height: '240px' },
    });
    api.setNavigation(true);
    api.refreshTransformFrame();
    expect(frame.hidden).toBe(true);
  });

  it('starts corner drags immediately instead of treating them as deferred taps', () => {
    const code = html.slice(
      html.indexOf('      function shouldDeferTouch(e)'),
      html.indexOf('      function pinchMetrics()'),
    );
    const api = runInNewContext(
      `
      let tool = 'wand', space = false, sampling = false;
      ${code}
      ({ shouldDeferTouch, setTool: (value) => { tool = value; }, setSpace: (value) => { space = value; }, setSampling: (value) => { sampling = value; } });
      `,
      { stage: { contains: () => true } },
    );
    const tap = { target: { closest: () => null } };
    const corner = { target: { closest: () => ({}) } };
    expect(api.shouldDeferTouch(tap)).toBe(true);
    expect(api.shouldDeferTouch(corner)).toBe(false);
    api.setTool('smart');
    expect(api.shouldDeferTouch(corner)).toBe(false);
    api.setTool('text');
    expect(api.shouldDeferTouch(tap)).toBe(true);
    api.setSpace(true);
    expect(api.shouldDeferTouch(tap)).toBe(false);
    api.setSpace(false);
    api.setTool('clone');
    expect(api.shouldDeferTouch({ ...tap, altKey: true })).toBe(false);
    api.setSampling(true);
    expect(api.shouldDeferTouch(tap)).toBe(true);
  });
});
