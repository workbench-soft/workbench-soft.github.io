import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { finishLayerTransform, shouldStartTransform } from './engine/transform-lifecycle';

function fixture() {
  const calls: string[] = [];
  const action = (name: string) => vi.fn(() => calls.push(name));
  const ports = {
    restore: action('restore'),
    clearMask: action('clear'),
    selectLayer: action('select'),
    shouldReturnToSmart: vi.fn(() => true),
    chooseSmart: action('smart'),
    remember: action('remember'),
    renderLayers: action('layers'),
    say: action('say'),
    refreshBounds: action('bounds'),
    renderOverlay: action('overlay'),
    resizeViewport: action('resize'),
  };
  return { calls, ports, before: { revision: 1 } };
}

describe('Paint layer transform lifecycle', () => {
  it('commits an extracted object and returns to its source before recording history', () => {
    const { calls, ports, before } = fixture();
    finishLayerTransform({ documentBefore: before, changed: true, returnSourceId: 7 }, false, ports);
    expect(calls).toEqual(['clear', 'select', 'smart', 'remember', 'layers', 'say', 'bounds', 'overlay', 'resize']);
    expect(ports.selectLayer).toHaveBeenCalledWith(7);
    expect(ports.remember).toHaveBeenCalledWith(before);
  });

  it('restores cancelled or unchanged transformations without creating history', () => {
    const { calls, ports, before } = fixture();
    finishLayerTransform({ documentBefore: before, changed: true }, true, ports);
    expect(calls).toEqual(['restore', 'bounds', 'overlay', 'resize']);
    calls.length = 0;
    finishLayerTransform({ documentBefore: before, changed: false }, false, ports);
    expect(calls).toEqual(['restore', 'bounds', 'overlay', 'resize']);
    expect(ports.remember).not.toHaveBeenCalled();
  });

  it('does not record history before a transformation starts', () => {
    const { calls, ports } = fixture();
    finishLayerTransform({}, false, ports);
    expect(calls).toEqual(['overlay', 'resize']);
  });

  it('preserves temporary tool selection and supports ordinary layer commits', () => {
    const { calls, ports, before } = fixture();
    ports.shouldReturnToSmart.mockReturnValue(false);
    finishLayerTransform({ documentBefore: before, changed: true, returnSourceId: 7 }, false, ports);
    expect(ports.chooseSmart).not.toHaveBeenCalled();
    calls.length = 0;
    finishLayerTransform({ documentBefore: before, changed: true }, false, ports);
    expect(calls).toEqual(['clear', 'remember', 'layers', 'say', 'bounds', 'overlay', 'resize']);
  });

  it('requires two screen pixels of movement unless a keyboard edit or active edit is in progress', () => {
    const start = { x: 0, y: 0 };
    expect(shouldStartTransform({ start }, { x: 0.5, y: 0 }, 2)).toBe(false);
    expect(shouldStartTransform({ start }, { x: 1, y: 0 }, 2)).toBe(true);
    expect(shouldStartTransform({ start, keyboard: true }, start, 1)).toBe(true);
    expect(shouldStartTransform({ start, documentBefore: {} }, start, 1)).toBe(true);
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/transform-lifecycle.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/transform-lifecycle.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
