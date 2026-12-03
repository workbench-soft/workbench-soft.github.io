import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createGestureQueue } from '../../public/paint/modules/gesture-queue.js';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
const engine = readFileSync(new URL('../../public/paint/editor-engine.js', import.meta.url), 'utf8');

function setupQueue() {
  const frames = new Map<number, () => void>();
  const batches: number[][] = [];
  let id = 0;
  const queue = createGestureQueue(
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

describe('Paint accessible input', () => {
  it('exposes canvas instructions and unambiguous selection tool names', () => {
    expect(html).toContain('aria-describedby="canvasHelp toolGuide"');
    expect(html).toContain('id="canvasHelp"');
    expect(html).toContain('aria-label="Rectangle selection · M"');
    expect(html).toContain('aria-label="Ellipse selection"');
    expect(engine).toContain("b.setAttribute('aria-keyshortcuts'");
  });
});
