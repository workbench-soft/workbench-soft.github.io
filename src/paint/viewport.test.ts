import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
const viewportCode = html.slice(html.indexOf('      function localPoint(e)'), html.indexOf('      const toolNames'));

function setup() {
  const frames = new Map<number, () => void>();
  const stage = { style: {} };
  const labels = { zoom: { textContent: '' }, dimensions: { textContent: '' } };
  let frameId = 0;
  const api = runInNewContext(
    `
    let zoom = 1, viewX = 0, viewY = 0, viewFrame = 0, fitMode = true;
    let viewportWidth = 0, viewportHeight = 0, renderedZoom = 0, renderedWidth = 0, renderedHeight = 0;
    let gesture = null, touchNavigation = false, pinch = null;
    ${viewportCode}
    fit();
    ({ setZoom, panTo, fit, point, state: () => ({ zoom, viewX, viewY, fitMode }),
      setGesture: (value) => { gesture = value; } });
    `,
    {
      image: { width: 960, height: 600 },
      viewport: { clientWidth: 1200, clientHeight: 800, getBoundingClientRect: () => ({ left: 100, top: 50 }) },
      stage,
      $: (key: keyof typeof labels) => labels[key],
      refreshCloneIndicators: () => {},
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
  return { api, frames, stage };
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

  it('does not change zoom during an active painting gesture', () => {
    const { api } = setup();
    api.setGesture({ kind: 'brush' });
    api.setZoom(4);
    expect(api.state().zoom).toBe(1);
  });
});
