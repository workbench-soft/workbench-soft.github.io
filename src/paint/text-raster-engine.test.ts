import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { measureTextBounds, renderTextRaster, type TextMetadata } from './engine/text-bounds';

const metadata: TextMetadata = {
  value: 'Hello\nWorld',
  font: 'sans-serif',
  size: 20,
  color: '#123456',
  x: -10,
  y: 15,
  sx: 2,
  sy: 1,
  bold: true,
};

function fixture() {
  const context = {
    translate: vi.fn(),
    transform: vi.fn(),
    scale: vi.fn(),
    fillText: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    measureText: vi.fn(() => ({
      actualBoundingBoxLeft: 0,
      actualBoundingBoxRight: 50,
      actualBoundingBoxAscent: 0,
      actualBoundingBoxDescent: 20,
    })),
    font: '',
    fillStyle: '',
    textBaseline: '',
  };
  const canvas = { width: 0, height: 0, getContext: () => context } as unknown as HTMLCanvasElement;
  return { context, canvas };
}

describe('Paint editable text raster', () => {
  it('renders multiline text with original metadata and document dimensions', () => {
    const { context, canvas } = fixture();
    expect(renderTextRaster(() => canvas, 100, 80, metadata)).toBe(canvas);
    expect(canvas).toMatchObject({ width: 100, height: 80 });
    expect(context.translate).toHaveBeenCalledWith(-10, 15);
    expect(context.scale).toHaveBeenCalledWith(2, 1);
    expect(context.font).toBe('bold 20px sans-serif');
    expect(context.fillStyle).toBe('#123456');
    expect(context.textBaseline).toBe('top');
    expect(context.fillText.mock.calls).toEqual([['Hello', 0, 0], ['World', 0, 24]]);
  });

  it('retains affine transforms instead of applying scale twice', () => {
    const { context, canvas } = fixture();
    renderTextRaster(() => canvas, 100, 80, { ...metadata, matrix: [0, 1, -1, 0] });
    expect(context.transform).toHaveBeenCalledExactlyOnceWith(0, 1, -1, 0, 0, 0);
    expect(context.scale).not.toHaveBeenCalled();
  });

  it('measures retained off-canvas text without clipping to the document', () => {
    const { context } = fixture();
    expect(measureTextBounds(context as unknown as CanvasRenderingContext2D, metadata)).toEqual({
      x: -10,
      y: 15,
      w: 100,
      h: 44,
    });
    expect(context.restore).toHaveBeenCalledOnce();
  });
});

it('keeps standalone text bounds synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/text-bounds.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/text-bounds.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
