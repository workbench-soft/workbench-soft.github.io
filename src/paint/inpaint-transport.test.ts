import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { requestGeminiInpaint } from './engine/inpaint-transport';

function fixture() {
  const controller = new AbortController();
  const request = { prompt: 'repair', image: 'original', mask: 'mask', signal: controller.signal };
  const image = { naturalWidth: 512, naturalHeight: 512 } as HTMLImageElement;
  const response = { image: { data: 'pixels', mimeType: 'image/png' } };
  const fetch = vi.fn(async () => Response.json(response));
  const decode = vi.fn(async () => image);
  const current = vi.fn(() => true);
  const ports = { fetch: fetch as unknown as typeof globalThis.fetch, decode, current };
  return { controller, request, image, fetch, decode, current, ports };
}

describe('Paint private inpaint transport', () => {
  it('sends the crop and mask with the request abort signal and decodes the reply', async () => {
    const f = fixture();
    expect(await requestGeminiInpaint(f.request, f.ports)).toBe(f.image);
    expect(f.fetch).toHaveBeenCalledWith('/paint/ai/inpaint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: f.controller.signal,
      body: JSON.stringify({ prompt: 'repair', image: 'original', mask: 'mask' }),
    });
    expect(f.decode).toHaveBeenCalledWith('data:image/png;base64,pixels');
  });

  it('rejects HTTP failures and invalid image payloads before decoding', async () => {
    const f = fixture();
    f.fetch.mockResolvedValueOnce(Response.json({ error: 'unavailable' }, { status: 503 }));
    await expect(requestGeminiInpaint(f.request, f.ports)).rejects.toThrow('unavailable');
    f.fetch.mockResolvedValueOnce(Response.json({ image: { data: 'pixels', mimeType: 'image/svg+xml' } }));
    await expect(requestGeminiInpaint(f.request, f.ports)).rejects.toThrow('invalid image');
    expect(f.decode).not.toHaveBeenCalled();
  });

  it('ignores a superseded response without decoding its pixels', async () => {
    const f = fixture();
    f.current.mockReturnValue(false);
    expect(await requestGeminiInpaint(f.request, f.ports)).toBeNull();
    expect(f.decode).not.toHaveBeenCalled();
  });

  it('discards decoded results if cancellation occurred while decoding', async () => {
    const f = fixture();
    f.decode.mockImplementationOnce(async () => {
      f.controller.abort();
      return f.image;
    });
    expect(await requestGeminiInpaint(f.request, f.ports)).toBeNull();
  });

  it('rejects an unexpected generated aspect ratio', async () => {
    const f = fixture();
    f.decode.mockResolvedValueOnce({ naturalWidth: 512, naturalHeight: 256 } as HTMLImageElement);
    await expect(requestGeminiInpaint(f.request, f.ports)).rejects.toThrow('aspect ratio');
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/inpaint-transport.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/inpaint-transport.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
