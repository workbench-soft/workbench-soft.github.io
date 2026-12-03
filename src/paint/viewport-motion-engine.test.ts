import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createViewportMotion } from './engine/viewport-motion';

function fixture(reduced = false) {
  let time = 0;
  let nextId = 0;
  let position = { x: 0, y: 0 };
  const frames = new Map<number, (time: number) => void>();
  const move = vi.fn((x: number, y: number) => {
    position = { x: position.x + x, y: position.y + y };
    return { x, y };
  });
  const motion = createViewportMotion({
    request: (callback) => {
      const id = ++nextId;
      frames.set(id, callback);
      return id;
    },
    cancel: (id) => {
      frames.delete(id);
    },
    now: () => time,
    move,
    reduced: () => reduced,
  });
  function step(ms = 16) {
    time += ms;
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((callback) => callback(time));
  }
  return { motion, frames, move, step, position: () => position };
}

describe('typed viewport motion', () => {
  it('moves immediately and never queues animation for reduced motion', () => {
    const f = fixture(true);
    f.motion.scroll(20, -10);
    expect(f.position()).toEqual({ x: 20, y: -10 });
    expect(f.frames.size).toBe(0);
    f.motion.begin();
    f.motion.drag(10, 0);
    f.motion.release();
    expect(f.frames.size).toBe(0);
  });

  it('coalesces wheel input into a single animation and settles the requested displacement', () => {
    const f = fixture();
    f.motion.scroll(30, 10);
    f.motion.scroll(20, -5);
    expect(f.frames.size).toBe(1);
    for (let i = 0; i < 100 && f.frames.size; i++) f.step();
    expect(f.position().x).toBeCloseTo(50);
    expect(f.position().y).toBeCloseTo(-5);
    expect(f.frames.size).toBe(0);
  });

  it('cancels old motion on drag and allows inertial release', () => {
    const f = fixture();
    f.motion.scroll(50, 0);
    f.motion.begin();
    expect(f.frames.size).toBe(0);
    f.step();
    f.motion.drag(20, 0);
    f.motion.release();
    expect(f.frames.size).toBe(1);
    f.step();
    expect(f.position().x).toBeGreaterThan(20);
    expect(f.motion.stop()).toBe(true);
    expect(f.frames.size).toBe(0);
  });
});

it('keeps standalone viewport motion synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/viewport-motion.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/viewport-motion.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
