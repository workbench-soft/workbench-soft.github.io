import { describe, expect, it } from 'vitest';
import { setup } from './viewport-fixture';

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
    expect(labels.zoom.ariaLabel).toBe('800% zoom. Reset to actual size');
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
