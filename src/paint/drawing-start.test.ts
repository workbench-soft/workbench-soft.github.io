import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { beginDrawingGesture } from './engine/drawing-start';

function fixture() {
  const point = { x: 30, y: 30 };
  const event = { pointerId: 1, pointerType: 'pen', pressure: 0.5, type: 'pointerdown' };
  const settings = { size: 12, color: '#123456', opacity: 0.4, feather: 0.2, strength: 0.5, filled: false };
  const source = {};
  const state = {};
  const ports = {
    width: 100,
    height: 100,
    isSelection: (kind: string) => kind === 'lasso',
    isShape: (kind: string) => kind === 'rect',
    setGesture: vi.fn(),
    capture: vi.fn(),
    refreshSelection: vi.fn(),
    prepareEdit: vi.fn(() => state),
    sourceCanvas: vi.fn(() => source),
    clearText: vi.fn(),
    clearLayer: vi.fn(),
    captureClone: vi.fn(() => ({ x: 20, y: 25 })),
    refreshClone: vi.fn(),
    cloneDab: vi.fn(),
    freehandStroke: vi.fn(),
    composite: vi.fn(),
  };
  return { point, event, settings, source, state, ports };
}

describe('Paint drawing gesture start', () => {
  it('captures selection input without allocating document history or changing pixels', () => {
    const { point, event, settings, ports } = fixture();
    beginDrawingGesture('lasso', point, event, null, 'replace', settings, ports);
    expect(ports.setGesture).toHaveBeenCalledWith(expect.objectContaining({ kind: 'lasso', points: [point] }));
    expect(ports.capture).toHaveBeenCalledWith(1);
    expect(ports.refreshSelection).toHaveBeenCalledOnce();
    expect(ports.prepareEdit).not.toHaveBeenCalled();
    expect(ports.composite).not.toHaveBeenCalled();
  });

  it('preserves the projected hover origin and axis when starting a gesture', () => {
    const { point, event, settings, ports } = fixture();
    const axis = { origin: { x: 10, y: 30 }, angle: 0 };
    beginDrawingGesture('lasso', point, event, axis, 'replace', settings, ports);
    expect(ports.setGesture).toHaveBeenCalledWith(expect.objectContaining({ axis, start: point, last: point }));
  });

  it('initializes pencil pressure and width with one copy-on-write snapshot', () => {
    const { point, event, settings, source, state, ports } = fixture();
    beginDrawingGesture('pencil', point, event, null, 'replace', settings, ports);
    expect(ports.prepareEdit).toHaveBeenCalledOnce();
    expect(ports.sourceCanvas).toHaveBeenCalledWith(state);
    expect(ports.freehandStroke).toHaveBeenCalledWith(
      point,
      point,
      expect.objectContaining({ width: 3, pressure: 0.5, before: source }),
    );
    expect(ports.composite).toHaveBeenCalledWith(source, false, 0.4, { x: 25, y: 25, w: 10, h: 10 });
  });

  it('captures the clone raster before drawing and preserves the source offset', () => {
    const { point, event, settings, ports } = fixture();
    beginDrawingGesture('clone', point, event, null, 'replace', settings, ports);
    expect(ports.captureClone).toHaveBeenCalledOnce();
    expect(ports.cloneDab).toHaveBeenCalledWith(point, expect.objectContaining({ offset: { x: -10, y: -5 } }));
    expect(ports.freehandStroke).not.toHaveBeenCalled();
  });

  it('does not create a freehand dab for a shape', () => {
    const { point, event, settings, ports } = fixture();
    beginDrawingGesture('rect', point, event, null, 'replace', settings, ports);
    expect(ports.freehandStroke).not.toHaveBeenCalled();
    expect(ports.composite).toHaveBeenCalledOnce();
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/drawing-start.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/drawing-start.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
