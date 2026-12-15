import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it, vi } from 'vitest';
import { prepareExport } from './export-image';

const options = {
  w: 2,
  h: 2,
  mime: 'image/png',
  transparent: true,
  background: '#fff',
  quality: 0.9,
};

function fixture(blob: Blob) {
  const context = {
    fillStyle: '',
    fillRect: vi.fn(),
    imageSmoothingEnabled: false,
    imageSmoothingQuality: 'low',
    drawImage: vi.fn(),
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => context,
    toBlob: vi.fn((callback: BlobCallback) => callback(blob)),
  } as unknown as HTMLCanvasElement;
  return { canvas, context, makeCanvas: () => canvas };
}

it('uses the injected exact-alpha PNG encoder and releases the temporary canvas', async () => {
  const blob = new Blob(['png'], { type: 'image/png' });
  const { canvas, context, makeCanvas } = fixture(blob);
  const encodeRgbaPng = vi.fn(async () => blob);
  const loadRgbaPng = vi.fn(async () => ({ encodeRgbaPng }) as unknown as typeof import('./export-rgba-png.js'));
  const prepared = prepareExport({} as CanvasImageSource, options, makeCanvas, { loadRgbaPng });
  expect(await prepared.encode()).toBe(blob);
  expect(loadRgbaPng).toHaveBeenCalledOnce();
  expect(encodeRgbaPng).toHaveBeenCalledWith(context, 2, 2);
  expect(canvas.toBlob).not.toHaveBeenCalled();
  expect(canvas).toMatchObject({ width: 0, height: 0 });
});

it('falls back to browser encoding if the optional PNG encoder cannot load', async () => {
  const blob = new Blob(['png'], { type: 'image/png' });
  const { canvas, makeCanvas } = fixture(blob);
  const loadRgbaPng = vi.fn(async () => {
    throw new Error('encoder unavailable');
  });
  const prepared = prepareExport(
    {} as CanvasImageSource,
    options,
    makeCanvas,
    { loadRgbaPng: loadRgbaPng as unknown as () => Promise<typeof import('./export-rgba-png.js')> },
  );
  expect(await prepared.encode()).toBe(blob);
  expect(canvas.toBlob).toHaveBeenCalledOnce();
});

it('keeps the standalone export runtime synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./export-image.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../../public/paint/modules/export-image.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
