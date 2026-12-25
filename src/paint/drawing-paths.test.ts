import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { selectionPath, shape, stroke } from './engine/drawing-paths';

function context() {
  const mock = {
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    rect: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
  };
  return { mock, ctx: mock as unknown as CanvasRenderingContext2D };
}

describe('typed drawing paths', () => {
  it('renders a stationary stroke as a round dab', () => {
    const { mock, ctx } = context();
    stroke(ctx, { x: 2, y: 3 }, { x: 2, y: 3 }, 6, '#123456');
    expect(mock.arc).toHaveBeenCalledWith(2, 3, 3, 0, Math.PI * 2);
    expect(mock.fill).toHaveBeenCalledOnce();
  });

  it('creates closed lasso paths and ellipse selections', () => {
    const { mock, ctx } = context();
    const a = { x: 2, y: 4 };
    const b = { x: 6, y: 10 };
    selectionPath(ctx, 'lasso', a, b, [b]);
    expect(mock.moveTo).toHaveBeenCalledWith(2, 4);
    expect(mock.lineTo).toHaveBeenCalledWith(6, 10);
    expect(mock.closePath).toHaveBeenCalledOnce();
    selectionPath(ctx, 'ellipseSelect', a, b, []);
    expect(mock.ellipse).toHaveBeenCalledWith(4, 7, 2, 3, 0, 0, Math.PI * 2);
  });

  it('normalizes shape coordinates and fills closed shapes', () => {
    const { mock, ctx } = context();
    const points = vi.fn(() => [
      { x: 0.1, y: 0.2 },
      { x: 0.3, y: 0.4 },
    ]);
    shape(ctx, 'rect', { x: 10, y: 20 }, { x: 30, y: 40 }, { color: '#000', width: 2, filled: true }, 100, 100, points);
    expect(points).toHaveBeenCalledWith('rectangle', { x: 0.1, y: 0.2 }, { x: 0.3, y: 0.4 }, 1, {
      clamp: false,
      circleSteps: 256,
      headShare: 1,
      headMax: 0.1,
    });
    expect(mock.moveTo).toHaveBeenCalledWith(10, 20);
    expect(mock.lineTo).toHaveBeenCalledWith(30, 40);
    expect(mock.closePath).toHaveBeenCalledOnce();
    expect(mock.fill).toHaveBeenCalledOnce();
    expect(mock.stroke).not.toHaveBeenCalled();
  });

  // Many short lines leave pale spots inside the outline.
  it('draws the outline of an ellipse as one curve', () => {
    const { mock, ctx } = context();
    const settings = { color: '#000', width: 6, filled: false };
    shape(ctx, 'ellipse', { x: 100, y: 25 }, { x: 15, y: 75 }, settings, 120, 100, vi.fn());
    expect(mock.ellipse).toHaveBeenCalledWith(57.5, 50, 42.5, 25, 0, 0, Math.PI * 2);
    expect(mock.lineTo).not.toHaveBeenCalled();
    expect(mock.stroke).toHaveBeenCalledOnce();
  });
});

it.each(['clone-stamp', 'drawing-paths'])('keeps %s runtime synchronized with TypeScript', (name) => {
  const source = readFileSync(new URL(`./engine/${name}.ts`, import.meta.url), 'utf8');
  const runtime = readFileSync(new URL(`../../public/paint/modules/${name}.js`, import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
