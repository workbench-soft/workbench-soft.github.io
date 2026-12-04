import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { fitImportedLayer, canRetainImportedSource } from './engine/import-geometry';
import { encodeExport, exportFilename, validExportSize } from './engine/export-image';

describe('Paint import and export engine', () => {
  it('centers imported layers without enlarging the source', () => {
    expect(fitImportedLayer(200, 100, 100, 100)).toEqual({ scale: 0.5, x: 0, y: 25 });
    expect(fitImportedLayer(20, 10, 100, 100)).toEqual({ scale: 1, x: 40, y: 45 });
    expect(canRetainImportedSource(100, 10, 10, 20, 20, 600)).toBe(true);
    expect(canRetainImportedSource(100, 10, 10, 20, 20, 599)).toBe(false);
  });

  it('validates export limits and supported file extensions', () => {
    expect(validExportSize(100, 100, 10000)).toBe(true);
    expect(validExportSize(100, 100, 9999)).toBe(false);
    expect(validExportSize(8193, 1, 10000)).toBe(false);
    expect(validExportSize(1.5, 10, 10000)).toBe(false);
    expect(exportFilename(' drawing.PNG ', 'image/jpeg')).toBe('drawing.jpg');
    expect(exportFilename('', 'image/webp')).toBe('paint.webp');
    expect(() => exportFilename('drawing', 'image/gif')).toThrow('Unsupported image format');
  });

  it('fills the JPEG background, renders at the requested size and releases the scratch canvas', async () => {
    const blob = new Blob(['jpeg'], { type: 'image/jpeg' });
    const context = { fillStyle: '', fillRect: vi.fn(), drawImage: vi.fn() };
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => context,
      toBlob: (callback: BlobCallback) => callback(blob),
    };
    const source = {} as HTMLCanvasElement;
    const options = { w: 40, h: 20, mime: 'image/jpeg', transparent: true, background: '#fff', quality: 0.8 };
    expect(await encodeExport(source, options, () => canvas as unknown as HTMLCanvasElement)).toBe(blob);
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 40, 20);
    expect(context.drawImage).toHaveBeenCalledWith(source, 0, 0, 40, 20);
    expect(canvas).toMatchObject({ width: 0, height: 0 });
  });

  it('rejects unsupported browser encoding and still releases the scratch canvas', async () => {
    const context = { fillRect: vi.fn(), drawImage: vi.fn() };
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => context,
      toBlob: (callback: BlobCallback) => callback(new Blob([], { type: 'image/png' })),
    };
    const options = { w: 40, h: 20, mime: 'image/webp', transparent: true, background: '#fff', quality: 0.8 };
    await expect(
      encodeExport({} as HTMLCanvasElement, options, () => canvas as unknown as HTMLCanvasElement),
    ).rejects.toThrow('cannot export');
    expect(context.fillRect).not.toHaveBeenCalled();
    expect(canvas).toMatchObject({ width: 0, height: 0 });
  });
});

for (const module of ['import-geometry', 'export-image']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
