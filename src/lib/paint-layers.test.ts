import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
const floodCode = html.slice(html.indexOf('      function flood('), html.indexOf('      const $ ='));
const boundsCode = html.slice(html.indexOf('      function pixelBounds('), html.indexOf('      const corners ='));
const textCode = html.slice(html.indexOf('      function validText('), html.indexOf('      function editText('));
const { flood, pixelBounds, validText } = runInNewContext(
  floodCode + boundsCode + textCode + '({ flood, pixelBounds, validText });',
);

const worker = readFileSync(new URL('../../public/paint/smart-selection-worker.js', import.meta.url), 'utf8');
const maskCode = worker.slice(
  worker.indexOf('function bestObjectMask('),
  worker.indexOf('async function loadRuntime('),
);
const { bestObjectMask } = runInNewContext(maskCode + '({ bestObjectMask });');

describe('Paint smart object selection', () => {
  it('chooses the highest confidence mask containing the clicked pixel', () => {
    const candidates = new Uint8Array([1, 0, 0, 1, 1, 0, 0, 0, 1]);
    expect(Array.from(bestObjectMask(candidates, [0.6, 0.9, 0.99], 3, 1, 0, 0))).toEqual([255, 255, 0]);
    expect(Array.from(bestObjectMask(candidates, [0.6, 0.9, 0.99], 3, 1, 2, 0))).toEqual([0, 0, 255]);
  });

  it('rejects masks that do not contain the clicked object', () => {
    expect(bestObjectMask(new Uint8Array([1, 0, 0]), [0.9], 3, 1, 1, 0)).toBeNull();
  });

  it('does not constrain smart object recognition to a previous selection or wand tolerance', () => {
    const smart = html.slice(
      html.indexOf('      function smartSelect('),
      html.indexOf('      function liftSelection('),
    );
    expect(smart).toContain('smart-selection-worker.js');
    expect(smart).not.toContain('flood(');
    expect(smart).not.toContain('scope');
    expect(smart).not.toContain("value('tolerance')");
    expect(smart).toContain('applySelection(');
  });
});

describe('Paint raster layers', () => {
  it('selects disconnected objects of the same color without selecting the background', () => {
    const rgba = new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255, 255, 255, 255, 255]);
    expect(Array.from(flood(rgba, 3, 1, 0, 0, 0, false))).toEqual([255, 0, 255]);
    expect(Array.from(flood(rgba, 3, 1, 0, 0, 0, true))).toEqual([255, 0, 0]);
  });

  it('calculates an object bounding box from nontransparent pixels', () => {
    const data = new Uint8ClampedArray(4 * 3 * 4);
    data[(1 * 4 + 1) * 4 + 3] = 255;
    data[(2 * 4 + 2) * 4 + 3] = 128;
    const canvas = { width: 4, height: 3, getContext: () => ({ getImageData: () => ({ data }) }) };
    expect(pixelBounds(canvas)).toEqual({ x: 1, y: 1, w: 2, h: 2 });
    data.fill(0);
    expect(pixelBounds(canvas)).toBeNull();
  });

  it('validates editable text metadata and retains custom font family names', () => {
    const text = { value: 'Object', font: 'My Custom Font', color: '#ffffff', x: 1, y: 2, sx: 1, sy: 1, size: 32 };
    expect(validText(text)).toBe(true);
    expect(validText({ ...text, size: -1 })).toBe(false);
    expect(validText({ ...text, sx: 0 })).toBe(false);
  });
});
