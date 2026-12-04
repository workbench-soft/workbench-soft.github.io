import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { keyboardTransform } from './engine/keyboard-transform';
import { translationRegion } from './engine/transform-region';

describe('Paint typed transform geometry helpers', () => {
  const bounds = { x: 10, y: 20, w: 30, h: 40 };
  const identity = [1, 0, 0, 1, 0, 0];

  it('shares keyboard movement and resize geometry with pointer transforms', () => {
    expect(keyboardTransform(bounds, 'ArrowLeft')).toEqual({
      start: { x: 10, y: 20 },
      end: { x: 9, y: 20 },
      handle: -1,
      rotate: false,
    });
    expect(keyboardTransform(bounds, 'ArrowDown', true, true)).toEqual({
      start: { x: 10, y: 20 },
      end: { x: 10, y: 30 },
      handle: 3,
      rotate: false,
    });
  });

  it('rotates in opposite fifteen degree increments instead of resizing', () => {
    const left = keyboardTransform(bounds, '[', true, true);
    const right = keyboardTransform(bounds, ']', true, true);
    expect(left).toMatchObject({ start: { x: 35, y: 40 }, handle: -1, rotate: true });
    expect(right).toMatchObject({ start: left.start, handle: -1, rotate: true });
    expect(left.end.x).toBeCloseTo(right.end.x);
    expect(left.end.y - 40).toBeCloseTo(40 - right.end.y);
  });

  it('covers the old and new translated footprint with an interpolation guard', () => {
    expect(translationRegion(bounds, identity, [1, 0, 0, 1, 5, -3], 100, 100)).toEqual({
      x: 8,
      y: 15,
      w: 39,
      h: 47,
    });
    expect(translationRegion(bounds, null, [1, 0, 0, 1, -15, -25], 100, 100)).toEqual({
      x: 0,
      y: 0,
      w: 42,
      h: 62,
    });
  });

  it('falls back to full redraw for non-translation, missing, or full-canvas bounds', () => {
    expect(translationRegion(bounds, identity, [2, 0, 0, 2, 0, 0], 100, 100)).toBeNull();
    expect(translationRegion(bounds, [0, 1, -1, 0, 0, 0], identity, 100, 100)).toBeNull();
    expect(translationRegion(null, null, identity, 100, 100)).toBeNull();
    expect(translationRegion({ x: 0, y: 0, w: 100, h: 100 }, null, identity, 100, 100)).toBeNull();
  });
});

for (const module of ['keyboard-transform', 'transform-region']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
