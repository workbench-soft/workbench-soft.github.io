import { afterEach, describe, expect, it, vi } from 'vitest';
import { sampleInpaintPreview, reviewInpaint } from './engine/inpaint-preview';
import { inpaintPreviewLabels } from './engine/inpaint-preview-labels';
import type { InpaintPreview } from './ui/inpaint-dialog-types';

const source = { width: 3, height: 2, data: new Uint8ClampedArray(24).map((_, i) => i) } as ImageData;
const bounds = { left: 1, top: 0, width: 2, height: 1 };

function setup() {
  const controller = new AbortController();
  const result = { width: 2, height: 1, data: new Uint8ClampedArray(8) } as ImageData;
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ({ putImageData: vi.fn() }),
    toDataURL: vi.fn(() => 'data:image/png;base64,AA=='),
  };
  const ownerDocument = { createElement: () => canvas, getElementById: () => null } as unknown as Document;
  vi.stubGlobal('HTMLDialogElement', class {});
  vi.stubGlobal('ImageData', class {});
  const update = vi.fn<(preview: InpaintPreview | null, status: string) => void>();
  return {
    controller,
    canvas,
    update,
    input: { original: source, result, bounds, signal: controller.signal, ownerDocument },
  };
}

afterEach(() => vi.unstubAllGlobals());

describe('Inpaint preview images and confirmation', () => {
  it('samples the exact selected region without touching the source', () => {
    expect([...sampleInpaintPreview(source, bounds).data]).toEqual([4, 5, 6, 7, 8, 9, 10, 11]);
    expect(source.data[4]).toBe(4);
  });

  it('bounds thumbnails to 384 pixels per side', () => {
    const large = { width: 800, height: 400, data: new Uint8ClampedArray(800 * 400 * 4) } as ImageData;
    const sample = sampleInpaintPreview(large, { left: 0, top: 0, width: 800, height: 400 });
    expect(sample).toMatchObject({ width: 384, height: 192 });
    expect(sample.data.byteLength).toBe(384 * 192 * 4);
  });

  it('publishes a single approval and clears the retained preview', async () => {
    const f = setup();
    const pending = reviewInpaint(f.input, 'en', f.update);
    const preview = f.update.mock.calls[0][0]!;
    expect(f.canvas.toDataURL).toHaveBeenCalledTimes(2);
    preview.apply();
    preview.apply();
    expect(await pending).toBe(true);
    expect(f.update.mock.calls).toHaveLength(2);
    expect(f.update).toHaveBeenLastCalledWith(null, '');
  });

  it('releases the preview on abort and ignores late approval', async () => {
    const f = setup();
    const pending = reviewInpaint(f.input, 'en', f.update);
    const preview = f.update.mock.calls[0][0]!;
    f.controller.abort();
    preview.apply();
    expect(await pending).toBe(false);
    expect(f.update).toHaveBeenLastCalledWith(null, '');
    expect(f.update.mock.calls).toHaveLength(2);
  });

  it('does not allocate or publish a pre-cancelled preview', async () => {
    const f = setup();
    f.controller.abort();
    expect(await reviewInpaint(f.input, 'en', f.update)).toBe(false);
    expect(f.canvas.toDataURL).not.toHaveBeenCalled();
    expect(f.update).not.toHaveBeenCalled();
  });

  it.each(['', 'xx', 'constructor', '__proto__'])('falls back to English for unknown locale %s', (locale) => {
    expect(inpaintPreviewLabels(locale)).toEqual(inpaintPreviewLabels('en'));
  });

  it('uses the primary language for regional locale tags', () => {
    expect(inpaintPreviewLabels('RU-ru')).toEqual(inpaintPreviewLabels('ru'));
  });

  it.each(['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'])('has complete preview copy for %s', (locale) => {
    const labels = inpaintPreviewLabels(locale);
    expect(Object.values(labels).every(Boolean)).toBe(true);
    if (locale !== 'en') expect(labels).not.toEqual(inpaintPreviewLabels('en'));
  });
});
