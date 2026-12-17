import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { canStartMaskGesture, gestureStartRoute, shouldStartPan, sourceTool } from './engine/gesture-start-routing';

function state(tool: string) {
  return {
    tool,
    button: 0,
    handle: false,
    sampling: false,
    hasSource: false,
    isSelection: false,
    canEdit: vi.fn(() => true),
  };
}

describe('Paint gesture start routing', () => {
  it('prioritizes mask editing over selection handles and point tools', () => {
    expect(gestureStartRoute({ ...state('inpaint'), handle: true })).toBe('inpaint');
    expect(gestureStartRoute({ ...state('fill'), handle: true })).toBe('resize');
    expect(gestureStartRoute(state('eyedropper'))).toBe('point');
    expect(gestureStartRoute(state('text'))).toBe('text');
  });

  it.each(['clone', 'healing'])('handles %s sampling and missing source before edit access', (tool) => {
    const source = state(tool);
    expect(gestureStartRoute({ ...source, sampling: true })).toBe('sample');
    expect(gestureStartRoute(source)).toBe('missing-source');
    expect(source.canEdit).not.toHaveBeenCalled();
    expect(gestureStartRoute({ ...source, hasSource: true })).toBe('drawing');
  });

  it('asks only Clone stamp and Healing brush for a source', () => {
    expect(['clone', 'healing', 'spotHealing', 'brush'].map(sourceTool)).toEqual([true, true, false, false]);
  });

  it('allows selections on locked layers without enabling raster editing', () => {
    const brush = state('brush');
    brush.canEdit.mockReturnValue(false);
    expect(gestureStartRoute(brush)).toBe('locked');
    brush.canEdit.mockClear();
    expect(gestureStartRoute({ ...brush, tool: 'lasso', isSelection: true })).toBe('drawing');
    expect(brush.canEdit).not.toHaveBeenCalled();
  });

  it('allows mask brushes outside existing bounds but requires a valid move hit', () => {
    const bounds = { x: 10, y: 20, w: 30, h: 40 };
    expect(canStartMaskGesture('move', undefined, bounds, { x: 40, y: 60 })).toBe(true);
    expect(canStartMaskGesture('move', undefined, bounds, { x: 41, y: 60 })).toBe(false);
    expect(canStartMaskGesture('move', 'se', bounds, { x: 50, y: 70 })).toBe(true);
    expect(canStartMaskGesture('move', 'se', null, { x: 50, y: 70 })).toBe(false);
    expect(canStartMaskGesture('brush', undefined, null, { x: 50, y: 70 })).toBe(true);
  });

  it('routes temporary pan, middle button and outside-stage clicks consistently', () => {
    expect(shouldStartPan('hand', false, 0, true)).toBe(true);
    expect(shouldStartPan('brush', true, 0, true)).toBe(true);
    expect(shouldStartPan('brush', false, 1, true)).toBe(true);
    expect(shouldStartPan('brush', false, 0, false)).toBe(true);
    expect(shouldStartPan('brush', false, 0, true)).toBe(false);
  });

  it.each(['gesture-start-routing', 'gesture-input-start', 'mask-input-start'])(
    'keeps %s runtime synchronized',
    (name) => {
      const source = readFileSync(new URL(`./engine/${name}.ts`, import.meta.url), 'utf8');
      const runtime = readFileSync(new URL(`../../public/paint/modules/${name}.js`, import.meta.url), 'utf8');
      const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
      const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
      expect(compile(runtime)).toBe(compile(source));
    },
  );
});
