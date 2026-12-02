import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
const helpers = html.slice(html.indexOf('      function composite('), html.indexOf('      function stroke('));

function fixture(selected = true) {
  const layer = {};
  const mask = {};
  const before = {};
  const clippedStroke = {};
  const ctx = { clearRect: vi.fn(), drawImage: vi.fn(), save: vi.fn(), restore: vi.fn() };
  const clippedStrokeCtx = { clearRect: vi.fn(), drawImage: vi.fn() };
  const renderDocument = vi.fn();
  let callback = () => {};
  const request = vi.fn((fn: () => void) => {
    callback = fn;
    return 1;
  });
  const cancel = vi.fn();
  const g = { before, kind: 'brush', opacity: 0.5 };
  const api = runInNewContext(helpers + '({ composite, queueStrokeComposite, finishStrokeComposite });', {
    image: { width: 200, height: 100 },
    layer,
    mask,
    clippedStroke,
    clippedStrokeCtx,
    before,
    ctx,
    selected,
    renderDocument,
    gesture: g,
    requestAnimationFrame: request,
    cancelAnimationFrame: cancel,
  });
  return {
    api,
    g,
    layer,
    mask,
    before,
    clippedStroke,
    ctx,
    clippedStrokeCtx,
    renderDocument,
    request,
    cancel,
    tick: () => callback(),
  };
}

describe('Paint stroke compositing', () => {
  it('restores the original canvas and clips a fresh copy instead of eroding the stroke', () => {
    const { api, before, layer, mask, clippedStroke, ctx, clippedStrokeCtx } = fixture();
    api.composite(before, false, 0.5);
    api.composite(before, false, 0.5);
    expect(ctx.drawImage.mock.calls).toEqual([
      [before, 0, 0],
      [clippedStroke, 0, 0],
      [before, 0, 0],
      [clippedStroke, 0, 0],
    ]);
    expect(clippedStrokeCtx.drawImage.mock.calls).toEqual([
      [layer, 0, 0],
      [mask, 0, 0],
      [layer, 0, 0],
      [mask, 0, 0],
    ]);
    expect(clippedStrokeCtx.clearRect).toHaveBeenCalledTimes(2);
  });

  it('composites once per animation frame and flushes the final stroke synchronously', () => {
    const { api, g, request, cancel, renderDocument, tick } = fixture(false);
    api.queueStrokeComposite(g);
    api.queueStrokeComposite(g);
    expect(request).toHaveBeenCalledTimes(1);
    expect(renderDocument).not.toHaveBeenCalled();
    tick();
    expect(renderDocument).toHaveBeenCalledTimes(1);
    api.queueStrokeComposite(g);
    api.finishStrokeComposite(g, false);
    expect(cancel).toHaveBeenCalledWith(1);
    expect(renderDocument).toHaveBeenCalledTimes(2);
  });

  it('cancels pending frames without committing a cancelled stroke', () => {
    const { api, g, cancel, renderDocument } = fixture();
    api.queueStrokeComposite(g);
    api.finishStrokeComposite(g, true);
    expect(cancel).toHaveBeenCalledWith(1);
    expect(renderDocument).not.toHaveBeenCalled();
  });
});
