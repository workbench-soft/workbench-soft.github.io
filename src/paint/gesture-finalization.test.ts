import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { changedSelectionBounds, finishDrawingGesture } from './engine/gesture-finalization';

function fixture() {
  const calls: string[] = [];
  const action = (name: string) => vi.fn(() => calls.push(name));
  const ports = {
    applySelection: action('selection'),
    restore: action('restore'),
    remember: action('remember'),
    renderLayers: action('layers'),
    publish: action('publish'),
    clearLayer: action('clear'),
    renderOverlay: action('overlay'),
    resizeViewport: action('resize'),
  };
  const gesture = { documentBefore: { revision: 1 } };
  return { calls, ports, gesture };
}

describe('Paint drawing gesture finalization', () => {
  it('commits a drawing once, then clears preview surfaces', () => {
    const { calls, ports, gesture } = fixture();
    finishDrawingGesture(gesture, false, false, ports);
    expect(calls).toEqual(['remember', 'layers', 'publish', 'clear', 'overlay', 'resize']);
    expect(ports.remember).toHaveBeenCalledWith(gesture.documentBefore);
    expect(ports.publish).toHaveBeenCalledWith(gesture);
  });

  it('restores cancelled raster edits without committing history or collaboration', () => {
    const { calls, ports, gesture } = fixture();
    finishDrawingGesture(gesture, true, false, ports);
    expect(calls).toEqual(['restore', 'clear', 'overlay', 'resize']);
    expect(ports.restore).toHaveBeenCalledWith(gesture.documentBefore);
  });

  it('applies a selection without recording raster history and ignores cancelled selections', () => {
    const { calls, ports, gesture } = fixture();
    finishDrawingGesture(gesture, false, true, ports);
    expect(calls).toEqual(['selection', 'clear', 'overlay', 'resize']);
    calls.length = 0;
    finishDrawingGesture(gesture, true, true, ports);
    expect(calls).toEqual(['overlay', 'clear', 'overlay', 'resize']);
  });

  it('detects all selection bounds changes without treating equal copies as edits', () => {
    const bounds = { x: 1, y: 2, w: 3, h: 4 };
    expect(changedSelectionBounds(bounds, { ...bounds })).toBe(false);
    for (const key of ['x', 'y', 'w', 'h'] as const) {
      expect(changedSelectionBounds(bounds, { ...bounds, [key]: bounds[key] + 1 })).toBe(true);
    }
  });

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/gesture-finalization.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(
      new URL('../../public/paint/modules/gesture-finalization.js', import.meta.url),
      'utf8',
    );
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
