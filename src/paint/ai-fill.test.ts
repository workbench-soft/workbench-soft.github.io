import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
const helpers = html.slice(html.indexOf('      function aiSelectionBounds('), html.indexOf('      function openAi('));
const { aiSelectionBounds, samePixels, blendMaskedPixel } = runInNewContext(
  helpers + '({ aiSelectionBounds, samePixels, blendMaskedPixel });',
);

describe('Paint AI fill', () => {
  it('finds the exact selection including partially covered edge pixels', () => {
    const mask = new Uint8ClampedArray(4 * 3 * 4);
    expect(aiSelectionBounds(mask, 4, 3)).toBeNull();
    mask[(1 * 4 + 1) * 4 + 3] = 255;
    mask[(2 * 4 + 3) * 4 + 3] = 1;
    expect(aiSelectionBounds(mask, 4, 3)).toEqual({ left: 1, top: 1, width: 3, height: 2 });
  });

  it('leaves unselected pixels intact and replaces selected pixels', () => {
    const original = new Uint8ClampedArray([10, 20, 30, 255, 60, 70, 80, 255]);
    const generated = new Uint8ClampedArray([200, 100, 0, 255, 255, 0, 100, 255]);
    blendMaskedPixel(original, 0, generated, 0, 0);
    blendMaskedPixel(original, 4, generated, 4, 1);
    expect(Array.from(original)).toEqual([10, 20, 30, 255, 255, 0, 100, 255]);
  });

  it('blends partial coverage using alpha rather than adding a dark fringe', () => {
    const original = new Uint8ClampedArray([0, 0, 0, 0]);
    const generated = new Uint8ClampedArray([200, 100, 50, 255]);
    blendMaskedPixel(original, 0, generated, 0, 0.5);
    expect(Array.from(original)).toEqual([200, 100, 50, 128]);
  });

  it('detects changes to the image or selection while waiting', () => {
    expect(samePixels(new Uint8Array([0, 1]), new Uint8Array([0, 1]))).toBe(true);
    expect(samePixels(new Uint8Array([0, 1]), new Uint8Array([1, 1]))).toBe(false);
    expect(samePixels(new Uint8Array([0]), new Uint8Array([0, 1]))).toBe(false);
  });

  it('ignores a cancelled status request when reopening the AI dialog', async () => {
    const dialog = {
      open: false,
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
      },
    };
    const fields = {
      aiDialog: dialog,
      aiStatus: { textContent: '' },
      aiGenerate: { disabled: false },
      aiPrompt: { disabled: false },
    };
    const requests: { signal: AbortSignal; resolve: (response: Response) => void }[] = [];
    const code = html.slice(html.indexOf('      const aiDialog ='), html.indexOf("      $('aiInpaint').onclick"));
    const api = runInNewContext(code + '({ openAi, cancelAi });', {
      $: (key: keyof typeof fields) => fields[key],
      gesture: null,
      touches: new Map(),
      loadingProject: false,
      selected: true,
      selectionBounds: {},
      canEdit: () => true,
      setAltHeld: () => {},
      space: false,
      location: { hostname: '127.0.0.1' },
      AbortController,
      fetch: (_url: string, init: { signal: AbortSignal }) =>
        new Promise<Response>((resolve) => requests.push({ signal: init.signal, resolve })),
    });
    api.openAi();
    api.cancelAi();
    expect(requests[0].signal.aborted).toBe(true);
    api.openAi();
    requests[0].resolve(Response.json({ available: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(fields.aiGenerate.disabled).toBe(true);
    requests[1].resolve(Response.json({ available: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(fields.aiGenerate.disabled).toBe(false);
  });
});
