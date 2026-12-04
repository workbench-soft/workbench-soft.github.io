import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { engine } from './viewport-fixture';
import { shouldDeferPointerAction } from './engine/pointer-input';

describe('Paint viewport overlays and touch routing', () => {
  it('positions transform controls in screen coordinates without repainting a canvas', () => {
    const attributes = new Set<string>();
    const frame = {
      hidden: true,
      style: {},
      toggleAttribute(name: string, force: boolean) {
        if (force) attributes.add(name);
        else attributes.delete(name);
        return force;
      },
    };
    const code = engine.slice(
      engine.indexOf('function refreshTransformFrame()'),
      engine.indexOf('function renderOverlay()'),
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
      { $: () => frame, image: { width: 960, height: 600 }, canEdit: () => true, setPropertyButton: () => {} },
    );
    api.refreshTransformFrame();
    expect(attributes.has('data-smart-picked')).toBe(false);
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
    const code = engine.slice(
      engine.indexOf('function shouldDeferTouch(e)'),
      engine.indexOf('function pinchMetrics()'),
    );
    const api = runInNewContext(
      `
      let tool = 'wand', space = false, sampling = false;
      ${code}
      ({ shouldDeferTouch, setTool: (value) => { tool = value; }, setSpace: (value) => { space = value; }, setSampling: (value) => { sampling = value; } });
      `,
      { stage: { contains: () => true }, shouldDeferPointerAction },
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
