import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import {
  constrainViewport,
  fitViewportGeometry,
  imagePoint,
  measurePinch,
  zoomViewport,
} from './engine/viewport-geometry';

describe('Paint viewport geometry', () => {
  it('keeps a reachable strip of the document in view', () => {
    const viewport = { width: 200, height: 100 };
    const image = { width: 80, height: 60 };
    expect(constrainViewport({ x: -500, y: 500 }, 2, viewport, image)).toEqual({ x: -128, y: 68 });
  });

  it('keeps the image point anchored under zoom and pinch translation', () => {
    const position = { x: 10, y: 20 };
    const anchor = { x: 50, y: 60 };
    const destination = { x: 70, y: 80 };
    const next = zoomViewport(position, 1, 2, anchor, destination)!;
    expect(next).toEqual({ x: -10, y: 0, zoom: 2 });
    expect(imagePoint(destination, next, next.zoom)).toEqual(imagePoint(anchor, position, 1));
  });

  it('clamps zoom and skips unchanged transforms', () => {
    const point = { x: 0, y: 0 };
    expect(zoomViewport(point, 1, 100, point, point)?.zoom).toBe(8);
    expect(zoomViewport(point, 1, 0, point, point)?.zoom).toBe(0.01);
    expect(zoomViewport(point, 1, 1, point, point)).toBeNull();
  });

  it('fits without enlarging and accounts for rulers', () => {
    expect(fitViewportGeometry({ width: 224, height: 124 }, { width: 400, height: 200 }, 0)).toEqual({
      x: 12,
      y: 12,
      zoom: 0.5,
    });
    expect(fitViewportGeometry({ width: 248, height: 148 }, { width: 400, height: 200 }, 24)).toEqual({
      x: 36,
      y: 36,
      zoom: 0.5,
    });
    expect(fitViewportGeometry({ width: 400, height: 400 }, { width: 50, height: 50 }, 0).zoom).toBe(1);
  });

  it('measures pinch midpoint and avoids division by zero', () => {
    expect(measurePinch({ x: 0, y: 0 }, { x: 6, y: 8 })).toEqual({ center: { x: 3, y: 4 }, distance: 10 });
    expect(measurePinch({ x: 2, y: 2 }, { x: 2, y: 2 }).distance).toBe(1);
  });
});

it('keeps standalone viewport geometry synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/viewport-geometry.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/viewport-geometry.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
