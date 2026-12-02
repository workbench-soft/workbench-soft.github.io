import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');

function setupQueue() {
  const code = html.slice(
    html.indexOf('      function createGestureQueue('),
    html.indexOf('      const gestureQueue ='),
  );
  const create = runInNewContext(code + '\ncreateGestureQueue;');
  const frames = new Map<number, () => void>();
  const batches: number[][] = [];
  let id = 0;
  const queue = create(
    (callback: () => void) => {
      frames.set(++id, callback);
      return id;
    },
    (key: number) => frames.delete(key),
    (batch: number[]) => batches.push(batch),
  );
  return { queue, frames, batches };
}

describe('Paint gesture frame scheduling', () => {
  it('preserves all pen samples without painting once per event', () => {
    const { queue, frames, batches } = setupQueue();
    queue.enqueue([1, 2, 3], true);
    queue.enqueue([4, 5], true);
    expect(frames.size).toBe(1);
    expect(batches).toEqual([]);
    frames.values().next().value!();
    expect(batches).toEqual([[1, 2, 3, 4, 5]]);
    expect(frames.size).toBe(0);
  });

  it('uses the latest position for shape and transform previews', () => {
    const { queue, frames, batches } = setupQueue();
    queue.enqueue([1], false);
    queue.enqueue([2, 3], false);
    expect(frames.size).toBe(1);
    queue.flush();
    expect(batches).toEqual([[3]]);
    expect(frames.size).toBe(0);
  });

  it('flushes before a key transition or gesture commit and drops cancelled samples', () => {
    const { queue, frames, batches } = setupQueue();
    queue.enqueue([1], true);
    queue.flush();
    queue.enqueue([2], true);
    queue.discard();
    queue.flush();
    expect(batches).toEqual([[1]]);
    expect(frames.size).toBe(0);
    queue.enqueue([3], true);
    queue.flush();
    expect(batches).toEqual([[1], [3]]);
  });
});

describe('Paint stroke compositing', () => {
  it('applies a soft mask to a scratch canvas, never to the accumulating stroke', () => {
    const code = html.slice(html.indexOf('      const maskedStroke ='), html.indexOf('      function stroke(c,'));
    const makeContext = () => ({
      clearRect: vi.fn(),
      drawImage: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      globalCompositeOperation: 'source-over',
      globalAlpha: 1,
    });
    const ctx = makeContext();
    const scratch = makeContext();
    const masked = { width: 0, height: 0, getContext: () => scratch };
    const image = { width: 32, height: 32 };
    const layer = {};
    const mask = {};
    const base = {};
    const renderDocument = vi.fn();
    const composite = runInNewContext(code + '\ncomposite;', {
      makeCanvas: () => masked,
      image,
      ctx,
      layer,
      mask,
      selected: true,
      renderDocument,
    });
    composite(base, false, 0.5);
    composite(base, false, 0.5);
    expect(scratch.drawImage.mock.calls).toEqual([
      [layer, 0, 0],
      [mask, 0, 0],
      [layer, 0, 0],
      [mask, 0, 0],
    ]);
    expect(ctx.drawImage.mock.calls).toEqual([
      [base, 0, 0],
      [masked, 0, 0],
      [base, 0, 0],
      [masked, 0, 0],
    ]);
    expect(renderDocument).toHaveBeenCalledTimes(2);
  });
});

describe('Paint accessible input', () => {
  it('exposes canvas instructions and unambiguous selection tool names', () => {
    expect(html).toContain('aria-describedby="canvasHelp toolGuide"');
    expect(html).toContain('id="canvasHelp"');
    expect(html).toContain('aria-label="Rectangle selection · M"');
    expect(html).toContain('aria-label="Ellipse selection"');
    expect(html).toContain("b.setAttribute('aria-keyshortcuts'");
  });
});
