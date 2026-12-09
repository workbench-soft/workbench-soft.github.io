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
    expect(f.fetch.mock.contexts).toEqual([undefined]);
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
    const cancel = vi.fn();
    f.fetch.mockImplementationOnce(async () => {
      f.current.mockReturnValue(false);
      return new Response(new ReadableStream({ cancel }));
    });
    expect(await requestGeminiInpaint(f.request, f.ports)).toBeNull();
    expect(cancel).toHaveBeenCalledOnce();
    expect(f.decode).not.toHaveBeenCalled();
  });

  it.each(['null', '{', '{"image":{"data":1,"mimeType":"image/png"}}'])(
    'rejects malformed response %s and allows a retry',
    async (body) => {
      const f = fixture();
      f.fetch.mockResolvedValueOnce(new Response(body));
      await expect(requestGeminiInpaint(f.request, f.ports)).rejects.toThrow('invalid image');
      expect(f.decode).not.toHaveBeenCalled();
      await expect(requestGeminiInpaint(f.request, f.ports)).resolves.toBe(f.image);
    },
  );

  it('cancels an oversized chunked response before decoding', async () => {
    const f = fixture();
    const chunk = new Uint8Array(1024 * 1024).fill(32);
    const cancel = vi.fn();
    f.fetch.mockResolvedValueOnce(new Response(new ReadableStream({ pull: (c) => c.enqueue(chunk), cancel })));
    await expect(requestGeminiInpaint(f.request, f.ports)).rejects.toThrow('invalid image');
    expect(cancel).toHaveBeenCalledOnce();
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

  it.each([0, NaN, 4097])('rejects an invalid decoded side length of %s', async (side) => {
    const f = fixture();
    f.decode.mockResolvedValueOnce({ naturalWidth: side, naturalHeight: side } as HTMLImageElement);
    await expect(requestGeminiInpaint(f.request, f.ports)).rejects.toThrow('invalid image');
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
