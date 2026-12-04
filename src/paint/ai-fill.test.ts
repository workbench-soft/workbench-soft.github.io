import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { aiSelectionBounds, samePixels, blendMaskedPixel } from '../../public/paint/modules/pixel-blending.js';
import { seamRadius, matchInpaintSeam } from '../../public/paint/modules/inpaint-seam.js';
import { localInpaint } from '../../public/paint/modules/inpaint.js';
import { createInpaintDialogPort } from '../../public/paint/modules/inpaint-dialog-port.js';
import { createInpaintFormState, renderNativeInpaintForm } from '../../public/paint/modules/inpaint-form-state.js';

const engine = readFileSync(new URL('../../public/paint/editor-engine.js', import.meta.url), 'utf8');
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
      aiPrompt: { disabled: false, required: false },
      aiBlend: { value: 'auto', disabled: false },
      aiBlendField: { hidden: true },
      aiMode: { value: 'local', disabled: false },
      aiGeminiOption: { disabled: true, hidden: true, title: '' },
      aiPromptField: { hidden: true },
      aiModeGuide: { textContent: '' },
    };
    const requests: { signal: AbortSignal; resolve: (response: Response) => void }[] = [];
    const code = engine.slice(
      engine.indexOf('let nativeAiDialog ='),
      engine.indexOf('nativeAiDialog?.addEventListener('),
    );
    const api = runInNewContext(code + '({ openAi, cancelAi });', {
      $: (key: keyof typeof fields) => fields[key],
      createInpaintDialogPort,
      createInpaintFormState,
      renderNativeInpaintForm,
      gesture: null,
      touches: new Map(),
      loadingProject: false,
      selected: true,
      selectionBounds: {},
      canEdit: () => true,
      allowSharedTool: () => true,
      sharedDocumentEdits: { pending: false },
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
    expect(fields.aiGeminiOption.disabled).toBe(true);
    expect(fields.aiGenerate.disabled).toBe(false);
    requests[1].resolve(Response.json({ available: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(fields.aiGeminiOption.disabled).toBe(false);
    expect(fields.aiGenerate.disabled).toBe(false);
  });

  it('repairs a flat opaque background and does not modify the known pixels', () => {
    const w = 7,
      h = 5;
    const pixels = new Uint8ClampedArray(w * h * 4);
    const mask = new Uint8ClampedArray(pixels.length);
    for (let p = 0; p < w * h; p++) pixels.set([20, 70, 160, 255], p * 4);
    for (let y = 1; y < 4; y++)
      for (let x = 2; x < 5; x++) {
        const i = (y * w + x) * 4;
        pixels.set([250, 10, 10, 255], i);
        mask[i + 3] = 255;
      }
    const result = localInpaint(w, h, pixels, mask);
    for (let p = 0; p < w * h; p++) expect(Array.from(result.slice(p * 4, p * 4 + 4))).toEqual([20, 70, 160, 255]);
    expect(pixels[(w + 2) * 4]).toBe(250);
  });

  it('preserves transparency and rejects a selection with no available surroundings', () => {
    const pixels = new Uint8ClampedArray([0, 0, 0, 0, 255, 0, 0, 255, 0, 0, 0, 0]);
    const mask = new Uint8ClampedArray(12);
    mask[7] = 255;
    expect(Array.from(localInpaint(3, 1, pixels, mask))).toEqual(Array(12).fill(0));
    mask[3] = mask[11] = 255;
    expect(() => localInpaint(3, 1, pixels, mask)).toThrow('surrounding pixels');
  });

  it('supports stronger or gentler edge blending and an exact off mode', () => {
    expect(seamRadius(100, 'gentle')).toBe(8);
    expect(seamRadius(100, 'auto')).toBe(15);
    expect(seamRadius(100, 'strong')).toBe(30);
    expect(seamRadius(100, 'off')).toBe(0);
    expect(seamRadius(1000, 'strong')).toBe(32);
    const original = new Uint8ClampedArray([10, 20, 30, 255, 200, 0, 0, 255, 10, 20, 30, 255]);
    const generated = new Uint8ClampedArray([80, 90, 100, 255, 120, 130, 140, 255, 80, 90, 100, 255]);
    const mask = new Uint8ClampedArray(12);
    mask[7] = 255;
    expect(Array.from(matchInpaintSeam(3, 1, original, generated, mask, 0))).toEqual([
      10, 20, 30, 255, 120, 130, 140, 255, 10, 20, 30, 255,
    ]);
  });

  it('matches the surrounding colors and tapers inward without restoring the old object', () => {
    const w = 11;
    const original = new Uint8ClampedArray(w * 4);
    const generated = new Uint8ClampedArray(w * 4);
    const mask = new Uint8ClampedArray(w * 4);
    for (let p = 0; p < w; p++) {
      const selected = p > 0 && p < w - 1;
      original.set(selected ? [255, 0, 0, 255] : [40, 50, 60, 255], p * 4);
      generated.set(selected ? [120, 130, 140, 255] : [70, 80, 90, 255], p * 4);
      if (selected) mask[p * 4 + 3] = 255;
    }
    const result = matchInpaintSeam(w, 1, original, generated, mask, 3);
    expect(Array.from(result.slice(0, 4))).toEqual([40, 50, 60, 255]);
    expect(Array.from(result.slice(4, 8))).toEqual([90, 100, 110, 255]);
    expect(Array.from(result.slice(8, 12))).toEqual([105, 115, 125, 255]);
    expect(Array.from(result.slice(12, 16))).toEqual([120, 130, 140, 255]);
    expect(Array.from(result.slice(20, 24))).toEqual([120, 130, 140, 255]);
    expect(Array.from(result.slice(40, 44))).toEqual([40, 50, 60, 255]);
    const softened = matchInpaintSeam(w, 1, original, generated, mask, 3, true);
    expect(softened[4]).toBeLessThan(result[4]);
    expect(softened[20]).toBe(120);
    expect(original[4]).toBe(255);
  });

  it('does not change alpha or borrow color from transparent surroundings', () => {
    const original = new Uint8ClampedArray([255, 0, 0, 0, 255, 0, 0, 255, 0, 255, 0, 0]);
    const generated = new Uint8ClampedArray([0, 0, 0, 255, 40, 50, 60, 128, 0, 0, 0, 255]);
    const mask = new Uint8ClampedArray(12);
    mask[7] = 255;
    expect(Array.from(matchInpaintSeam(3, 1, original, generated, mask, 3, true))).toEqual([
      255, 0, 0, 0, 40, 50, 60, 128, 0, 255, 0, 0,
    ]);
  });

  it('copies an intact matching periodic texture instead of blurring it', () => {
    const w = 40,
      h = 24;
    const expected = new Uint8ClampedArray(w * h * 4);
    const mask = new Uint8ClampedArray(expected.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const value = x % 4 < 2 ? 30 : 220;
        expected.set([value, value, value, 255], (y * w + x) * 4);
      }
    const pixels = new Uint8ClampedArray(expected);
    for (let y = 9; y < 15; y++)
      for (let x = 17; x < 23; x++) {
        const i = (y * w + x) * 4;
        pixels.set([255, 0, 0, 255], i);
        mask[i + 3] = 255;
      }
    expect(Array.from(localInpaint(w, h, pixels, mask, true))).toEqual(Array.from(expected));
  });

  it('falls back to smooth repair when no intact donor patch fits', () => {
    const w = 5,
      h = 5;
    const pixels = new Uint8ClampedArray(w * h * 4);
    const mask = new Uint8ClampedArray(pixels.length);
    for (let p = 0; p < w * h; p++) {
      pixels.set([70, 140, 200, 255], p * 4);
      if (p !== 0) mask[p * 4 + 3] = 255;
    }
    expect(Array.from(localInpaint(w, h, pixels, mask, true))).toEqual(
      Array.from(localInpaint(w, h, pixels, mask, false)),
    );
  });

  it('opens public repair without any private runner request', () => {
    const fields = {
      aiDialog: {
        open: false,
        showModal() {
          this.open = true;
        },
      },
      aiStatus: { textContent: '' },
      aiGenerate: { disabled: false, textContent: '' },
      aiPrompt: { disabled: false, required: false },
      aiBlend: { value: 'auto', disabled: false },
      aiBlendField: { hidden: true },
      aiMode: { value: 'gemini', disabled: false },
      aiGeminiOption: { disabled: false, hidden: false },
      aiPromptField: { hidden: false },
      aiModeGuide: { textContent: '' },
    };
    const code = engine.slice(
      engine.indexOf('let nativeAiDialog ='),
      engine.indexOf('nativeAiDialog?.addEventListener('),
    );
    const api = runInNewContext(code + '({ openAi });', {
      $: (key: keyof typeof fields) => fields[key],
      createInpaintDialogPort,
      createInpaintFormState,
      renderNativeInpaintForm,
      gesture: null,
      touches: new Map(),
      loadingProject: false,
      selected: true,
      selectionBounds: {},
      canEdit: () => true,
      allowSharedTool: () => true,
      sharedDocumentEdits: { pending: false },
      setAltHeld: () => {},
      space: false,
      location: { hostname: 'workbench-soft.com' },
      AbortController,
      fetch: () => {
        throw new Error('Public repair must not request the runner');
      },
    });
    api.openAi();
    expect(fields.aiMode.value).toBe('local');
    expect(fields.aiGeminiOption.disabled).toBe(true);
    expect(fields.aiGeminiOption.hidden).toBe(true);
    expect(fields.aiGenerate.disabled).toBe(false);
    expect(fields.aiPrompt.required).toBe(false);
  });
});
