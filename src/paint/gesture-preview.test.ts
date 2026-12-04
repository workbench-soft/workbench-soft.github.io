import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { renderGesturePreview } from './engine/gesture-preview';

function fixture(kind: string) {
  const region = { x: 2, y: 3, w: 8, h: 9 };
  const g = {
    kind,
    before: {},
    opacity: 0.4,
    start: { x: 1, y: 2 },
    last: { x: 3, y: 4 },
    points: [],
    dirtyRegion: region,
  };
  const context = {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    stroke: vi.fn(),
    setLineDash: vi.fn(),
  };
  const ports = {
    zoom: 2,
    overlay: context as unknown as CanvasRenderingContext2D,
    previewMask: vi.fn(),
    renderOverlay: vi.fn(),
    isSelection: (kind: string) => kind === 'rectSelect',
    isShape: (kind: string) => kind === 'rect',
    composite: vi.fn(),
    refreshIndicators: vi.fn(),
  };
  return { g, ports, context, region };
}

describe('Paint gesture preview', () => {
  it('consumes only the dirty region for a freehand stroke', () => {
    const { g, ports, region } = fixture('eraser');
    renderGesturePreview(g, ports);
    expect(ports.composite).toHaveBeenCalledWith(g.before, true, 0.4, region);
    expect(g.dirtyRegion).toBeNull();
    renderGesturePreview(g, ports);
    expect(ports.composite).toHaveBeenCalledOnce();
  });

  it('draws selection outlines in screen-scaled strokes without compositing pixels', () => {
    const { g, ports, context } = fixture('rectSelect');
    renderGesturePreview(g, ports);
    expect(context.rect).toHaveBeenCalledWith(1, 2, 2, 2);
    expect(context.stroke).toHaveBeenCalledTimes(2);
    expect(context.setLineDash).toHaveBeenCalledWith([2.5, 2]);
    expect(context.restore).toHaveBeenCalledOnce();
    expect(ports.composite).not.toHaveBeenCalled();
  });

  it('restores canvas state when selection rendering throws', () => {
    const { g, ports, context } = fixture('rectSelect');
    context.stroke.mockImplementation(() => {
      throw Error('stroke failure');
    });
    expect(() => renderGesturePreview(g, ports)).toThrow('stroke failure');
    expect(context.restore).toHaveBeenCalledOnce();
  });

  it('routes inpaint brushes exclusively to the mask preview', () => {
    const { g, ports } = fixture('inpaintBrush');
    renderGesturePreview(g, ports);
    expect(ports.previewMask).toHaveBeenCalledWith(g);
    expect(ports.renderOverlay).toHaveBeenCalledOnce();
    expect(ports.composite).not.toHaveBeenCalled();
    expect(ports.refreshIndicators).not.toHaveBeenCalled();
  });

  it('rebuilds shape previews from the immutable source', () => {
    const { g, ports } = fixture('rect');
    renderGesturePreview(g, ports);
    expect(ports.composite).toHaveBeenCalledWith(g.before, false, 0.4);
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/gesture-preview.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/gesture-preview.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
