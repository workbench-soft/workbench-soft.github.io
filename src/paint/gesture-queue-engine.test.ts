import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createGestureQueue } from './engine/gesture-queue';

function fixture() {
  let id = 0;
  const frames = new Map<number, () => void>();
  const consume = vi.fn<(events: number[]) => void>();
  const queue = createGestureQueue<number>(
    (callback) => {
      frames.set(++id, callback);
      return id;
    },
    (frame) => {
      frames.delete(frame);
    },
    consume,
  );
  return { queue, frames, consume };
}

describe('typed gesture queue', () => {
  it('retains all freehand samples in order and schedules one frame', () => {
    const { queue, frames, consume } = fixture();
    queue.enqueue([1, 2], true);
    queue.enqueue([3, 4], true);
    expect(frames.size).toBe(1);
    expect(consume).not.toHaveBeenCalled();
    frames.values().next().value?.();
    expect(consume).toHaveBeenCalledExactlyOnceWith([1, 2, 3, 4]);
    expect(frames.size).toBe(0);
  });

  it('uses only the latest event for non-freehand previews', () => {
    const { queue, consume } = fixture();
    queue.enqueue([1, 2], false);
    queue.enqueue([3, 4], false);
    queue.flush();
    expect(consume).toHaveBeenCalledExactlyOnceWith([4]);
  });

  it('flushes final samples once and discards canceled gestures', () => {
    const { queue, frames, consume } = fixture();
    queue.enqueue([1], true);
    queue.flush();
    queue.flush();
    queue.enqueue([2], true);
    queue.discard();
    queue.flush();
    expect(consume).toHaveBeenCalledExactlyOnceWith([1]);
    expect(frames.size).toBe(0);
  });
});

it('keeps standalone gesture queue synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/gesture-queue.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/gesture-queue.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
