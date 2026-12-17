import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it, vi } from 'vitest';
import { createExportJob } from './export-job';

it('forwards the optional RGBA PNG encoder through the export job', async () => {
  const blob = new Blob(['exact png'], { type: 'image/png' });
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
  const encodeRgbaPng = vi.fn(async () => blob);
  const loadRgbaPng = vi.fn(async () => ({ encodeRgbaPng }) as unknown as typeof import('./export-rgba-png.js'));
  const saveBlob = vi.fn();
  const job = createExportJob({
    image: {} as CanvasImageSource,
    makeCanvas: () => canvas,
    maxPixels: 4,
    say: vi.fn(),
    saveBlob,
    loadRgbaPng,
  });
  const result = await job.submit('portrait.png', {
    w: 2,
    h: 2,
    mime: 'image/png',
    transparent: true,
    background: '#fff',
    quality: 1,
  });
  expect(result).toEqual({ status: 'saved' });
  expect(encodeRgbaPng).toHaveBeenCalledWith(context, 2, 2);
  expect(saveBlob).toHaveBeenCalledWith(blob, 'portrait.png');
});

it.each(['export-image', 'export-job', 'export-controller'])('keeps generated %s runtime synchronized', (name) => {
  const source = readFileSync(new URL(`./${name}.ts`, import.meta.url), 'utf8');
  const runtime = readFileSync(new URL(`../../../public/paint/modules/${name}.js`, import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
