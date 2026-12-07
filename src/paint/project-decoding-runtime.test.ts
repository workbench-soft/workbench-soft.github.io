import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { decodeProjectState } from './engine/project-decoding';
import { projectRasterFixture, validPNG } from './project-raster-decoding-fixture';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function fixture() {
  const { project, layer, options } = projectRasterFixture(true);
  const bytes = Uint8Array.from(Buffer.from(validPNG.split(',')[1]!, 'base64')).buffer;
  const candidate = {
    ...project,
    resized: true,
    active: 1,
    layers: [
      { ...layer, png: bytes, pixelId: 0 },
      { ...layer, name: 'Second', png: bytes, pixelId: 0 },
    ],
  };
  const decode = vi.fn(async () => {});
  const drawImage = vi.fn();
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = 1;
      naturalHeight = 1;
      decode = decode;
    },
  );
  let id = 0;
  const newLayer = vi.fn((name: string, width: number, height: number) => ({
    id: ++id,
    name,
    canvas: { width, height, getContext: () => ({ drawImage }) } as unknown as HTMLCanvasElement,
  }));
  const pixels = new Map<number, HTMLCanvasElement>();
  const resizeHistory = new WeakSet<object>();
  const ports = { ...options.limits, blendModes: options.blendModes, newLayer, resizeHistory };
  return { candidate, decode, drawImage, newLayer, pixels, resizeHistory, ports };
}

describe('Paint canonical project recovery boundary', () => {
  it('restores buffered PNGs, shared canvas identity and resize history without changing the stored draft', async () => {
    const { candidate, decode, pixels, resizeHistory, ports } = fixture();
    const first = await decodeProjectState(candidate, 'draft', pixels, ports);
    const next = await decodeProjectState({ ...candidate, resized: false }, 'draft', pixels, ports);
    expect(first.activeId).toBe(first.layers[1]!.id);
    expect(first.layers[1]!.name).toBe('Second');
    expect(first.layers[0]!.canvas).toBe(first.layers[1]!.canvas);
    expect(next.layers[0]!.canvas).toBe(first.layers[0]!.canvas);
    expect(decode).toHaveBeenCalledOnce();
    expect(resizeHistory.has(first)).toBe(true);
    expect(resizeHistory.has(next)).toBe(false);
    expect(next.revision).not.toBe(first.revision);
    expect(candidate.layers[0]!.png).toBeInstanceOf(ArrayBuffer);
  });

  it('rejects invalid input before allocating layers', async () => {
    const { newLayer, pixels, ports } = fixture();
    await expect(decodeProjectState(null, null, pixels, ports)).rejects.toThrow('Invalid project');
    expect(newLayer).not.toHaveBeenCalled();
  });

  it('releases a recovery URL when the native decoder rejects', async () => {
    const { candidate, decode, drawImage, pixels, ports } = fixture();
    decode.mockRejectedValueOnce(new Error('Invalid native PNG'));
    const createURL = vi.spyOn(URL, 'createObjectURL');
    const revokeURL = vi.spyOn(URL, 'revokeObjectURL');
    await expect(decodeProjectState(candidate, 'draft', pixels, ports)).rejects.toThrow('Invalid native PNG');
    expect(drawImage).not.toHaveBeenCalled();
    expect(pixels.size).toBe(0);
    expect(createURL).toHaveBeenCalledOnce();
    expect(revokeURL).toHaveBeenCalledWith(createURL.mock.results[0]!.value);
  });

  it.each(['project-decode', 'project-decoding'])('keeps %s synchronized with its standalone module', (name) => {
    const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
