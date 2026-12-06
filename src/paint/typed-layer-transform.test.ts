import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { layerAtPoint, pickMoveLayer, transformText } from './engine/layer-transform';
import { transformGeometry } from './engine/transform-geometry';

const bounds = { x: 10, y: 20, w: 30, h: 40 };

function layer(id: number, alpha: number, visible = true, locked = false) {
  const getImageData = vi.fn(() => ({ data: [0, 0, 0, alpha] }));
  const canvas = { width: 100, height: 100, getContext: () => ({ getImageData }) } as unknown as HTMLCanvasElement;
  return { id, canvas, visible, locked, opacity: 1, getImageData };
}

describe('Paint typed layer transform', () => {
  it('picks the topmost visible opaque pixel and respects active-frame gaps', () => {
    const bottom = layer(1, 255);
    const active = layer(2, 0);
    const hidden = layer(3, 255, false);
    const layers = [bottom, active, hidden];
    expect(layerAtPoint(layers, 12, 25)).toBe(bottom);
    expect(hidden.getImageData).not.toHaveBeenCalled();
    expect(pickMoveLayer(layers, 2, bounds, 12, 25)).toBe(active);
    expect(pickMoveLayer(layers, 2, bounds, 12, 25, true, true)).toBe(bottom);
    expect(pickMoveLayer(layers, 2, bounds, 12, 25, false)).toBe(active);
    expect(layerAtPoint(layers, -1, 25)).toBeNull();
  });

  it('composes text transforms without losing editable metadata', () => {
    const text = { x: 3, y: 4, sx: 2, sy: 3, value: 'Hello' };
    expect(transformText(text, 0, 1, -1, 0, 10, 20)).toEqual({
      ...text,
      x: 6,
      y: 23,
      matrix: [0, 2, -3, 0],
    });
    expect(transformText({ ...text, matrix: [1, 2, 3, 4] }, 2, 0, 0, 3, 0, 0).matrix).toEqual([2, 6, 6, 12]);
  });

  it('returns an exact identity at the gesture origin without invoking snapping', () => {
    const snap = vi.fn((b) => b);
    const start = { x: 20, y: 30 };
    expect(
      transformGeometry({ original: bounds, start, rotate: false, handle: -1 }, start, false, 100, 100, snap),
    ).toEqual({ bounds, matrix: [1, 0, 0, 1, 0, 0], angle: 0, changed: false });
    expect(snap).not.toHaveBeenCalled();
  });

  it('permits off-canvas translation and preserves the opposite resize corner', () => {
    const start = { x: 10, y: 20 };
    const gesture = { original: bounds, start, rotate: false, handle: -1 };
    expect(transformGeometry(gesture, { x: -40, y: 20 }, false, 100, 100)).toMatchObject({
      bounds: { ...bounds, x: -40 },
      matrix: [1, 0, 0, 1, -50, 0],
      changed: true,
    });
    expect(transformGeometry({ ...gesture, handle: 0 }, { x: 0, y: 0 }, false, 100, 100)).toMatchObject({
      bounds: { x: 0, y: 0, w: 40, h: 60 },
      changed: true,
    });
  });

  it('rotates around the layer center', () => {
    const gesture = { original: bounds, start: { x: 35, y: 40 }, rotate: true, handle: -1 };
    const result = transformGeometry(gesture, { x: 25, y: 50 }, true, 100, 100);
    expect(result.angle).toBeCloseTo(Math.PI / 2);
    expect(result.matrix[0]).toBeCloseTo(0);
    expect(result.matrix[1]).toBeCloseTo(1);
    expect(result.matrix[4]).toBeCloseTo(65);
    expect(result.matrix[5]).toBeCloseTo(15);
    expect(result.changed).toBe(true);
  });
});

for (const module of ['layer-transform', 'transform-geometry']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
