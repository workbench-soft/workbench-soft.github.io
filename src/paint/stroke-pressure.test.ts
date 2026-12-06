import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { pressureSegments, strokePressure } from './engine/stroke-pressure';

describe('Pen pressure', () => {
  it('uses pressure only for supported pen drawing tools', () => {
    expect(strokePressure('brush', { pointerType: 'pen', pressure: 0.25 })).toBe(0.25);
    expect(strokePressure('eraser', { pointerType: 'pen', pressure: 0 })).toBe(0.1);
    expect(strokePressure('pencil', { pointerType: 'pen', pressure: 2 })).toBe(1);
    expect(strokePressure('brush', { pointerType: 'touch', pressure: 0.5 })).toBe(1);
    expect(strokePressure('brush', { pointerType: 'mouse', pressure: 0.5 })).toBe(1);
    expect(strokePressure('clone', { pointerType: 'pen', pressure: 0.5 })).toBe(1);
    expect(strokePressure('brush', { pointerType: 'pen', pressure: 0, type: 'pointerup' }, 0.6)).toBe(0.6);
  });

  it('joins increasing pressure segments and reaches the final width', () => {
    const segments: { a: { x: number; y: number }; b: { x: number; y: number }; width: number }[] = [];
    const a = { x: 0, y: 0 };
    const b = { x: 20, y: 10 };
    pressureSegments(a, b, 20, 0.2, 1, (a, b, width) => segments.push({ a, b, width }));
    expect(segments[0].a).toEqual(a);
    expect(segments.at(-1)).toEqual({ a: b, b, width: 20 });
    for (let i = 1; i < segments.length; i++) {
      expect(segments[i].a).toEqual(segments[i - 1].b);
      expect(segments[i].width).toBeGreaterThanOrEqual(segments[i - 1].width);
    }
  });

  it('retains one full-width capsule for mouse and touch', () => {
    const segments: number[] = [];
    pressureSegments({ x: 0, y: 0 }, { x: 20, y: 0 }, 12, 1, 1, (_a, _b, width) => segments.push(width));
    expect(segments).toEqual([12]);
  });
});

it('keeps standalone pressure handling synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/stroke-pressure.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/stroke-pressure.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
