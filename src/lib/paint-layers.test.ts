import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { bestObjectMask } from '../../public/paint/smart-selection-mask.js';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
const floodCode = html.slice(html.indexOf('      function flood('), html.indexOf('      const $ ='));
const boundsCode = html.slice(html.indexOf('      function pixelBounds('), html.indexOf('      const corners ='));
const textCode = html.slice(html.indexOf('      function validText('), html.indexOf('      function editText('));
const { flood, pixelBounds, validText } = runInNewContext(
  floodCode + boundsCode + textCode + '({ flood, pixelBounds, validText });',
);

const worker = readFileSync(new URL('../../public/paint/smart-selection-worker.js', import.meta.url), 'utf8');

describe('Paint smart object selection', () => {
  it('chooses the highest confidence mask containing the clicked pixel', () => {
    const candidates = new Uint8Array([1, 0, 0, 1, 1, 0, 0, 0, 1]);
    expect(Array.from(bestObjectMask(candidates, [0.6, 0.9, 0.99], 3, 1, 0, 0) ?? [])).toEqual([255, 255, 0]);
    expect(Array.from(bestObjectMask(candidates, [0.6, 0.9, 0.99], 3, 1, 2, 0) ?? [])).toEqual([0, 0, 255]);
  });

  it('rejects malformed masks and out-of-range points', () => {
    expect(bestObjectMask(new Uint8Array([1, 0]), [0.9], 3, 1, 0, 0)).toBeNull();
    expect(bestObjectMask(new Uint8Array([1]), [0.9], 0.5, 2, 0, 0)).toBeNull();
    expect(bestObjectMask(new Uint8Array([1, 0, 0]), [0.9], 3, 1, -1, 0)).toBeNull();
  });

  it('rejects masks that do not contain the clicked object', () => {
    expect(bestObjectMask(new Uint8Array([1, 0, 0]), [0.9], 3, 1, 1, 0)).toBeNull();
  });

  it('offers keyboard selection with explicit cancellation and labeled coordinates', () => {
    expect(html).toContain('for="smartX"');
    expect(html).toContain('for="smartY"');
    expect(html).toContain('id="smartCancel"');
    expect(html).toContain('if (smartKeyboard(e)) return;');
    expect(html).toContain("if (key === 'escape' && smartPending)");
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

describe('Paint selection interaction', () => {
  const modeCode = html.slice(html.indexOf('      function maskMode('), html.indexOf('      // Selection bounds'));

  it('honors the visible selection mode on touch and mouse without modifiers', () => {
    for (const tool of ['smart', 'wand', 'rectSelect']) {
      for (const value of ['replace', 'add', 'subtract']) {
        const { maskMode } = runInNewContext(modeCode + '({ maskMode });', {
          tool,
          $: () => ({ value }),
        });
        expect(maskMode({})).toBe(value);
      }
    }
  });

  it('preserves keyboard overrides for point selection and shape constraints', () => {
    for (const tool of ['smart', 'wand', 'rectSelect']) {
      const { maskMode } = runInNewContext(modeCode + '({ maskMode });', {
        tool,
        $: () => ({ value: 'replace' }),
      });
      expect(maskMode({ altKey: true, shiftKey: true })).toBe('subtract');
      expect(maskMode({ shiftKey: true })).toBe(tool === 'rectSelect' ? 'replace' : 'add');
    }
  });

  it('invalidates pending AI selection when changing layers, including switching back', () => {
    const layerCode = html.slice(
      html.indexOf('      function selectLayer('),
      html.indexOf('      function moveLayer('),
    );
    const context = {
      gesture: null,
      loadingProject: false,
      layers: [{ id: 1 }, { id: 2 }],
      activeId: 1,
      smartRequest: 7,
      smartPending: false,
      source: null,
      sampling: false,
      settleOpacity: () => {},
      bindActive: () => {},
      updateGuide: () => {},
      renderLayers: () => {},
    };
    const { selectLayer } = runInNewContext(layerCode + '({ selectLayer });', context);
    selectLayer(1);
    expect(context.smartRequest).toBe(7);
    selectLayer(2);
    selectLayer(1);
    expect(context.smartRequest).toBe(9);
  });

  it('reuses the newest transferred image even when the first queued click is superseded', async () => {
    const requests: { id: number; rgba?: Uint8Array }[] = [];
    type Request = { id: number; key: string; rgba?: Uint8Array };
    const self = { onmessage: (_event: { data: Request }) => {}, postMessage: () => {} };
    const handler = worker.slice(worker.indexOf('self.onmessage ='));
    const { drain } = runInNewContext(
      'let latestRequest = 0; let latestFrame; let queue = Promise.resolve();' + handler + '({ drain: () => queue });',
      { self, segment: (request: Request) => requests.push(request) },
    );
    const rgba = new Uint8Array([255, 0, 0, 255]);
    self.onmessage({ data: { id: 1, key: 'a', rgba } });
    self.onmessage({ data: { id: 2, key: 'a' } });
    await drain();
    expect(requests).toHaveLength(1);
    expect(requests[0].id).toBe(2);
    expect(requests[0].rgba).toBe(rgba);
  });

  it('skips superseded queued AI inference requests', async () => {
    const requests: number[] = [];
    const self = {
      onmessage: (_event: { data: { id: number; key: string; rgba?: Uint8Array } }) => {},
      postMessage: () => {},
    };
    const handler = worker.slice(worker.indexOf('self.onmessage ='));
    const { drain } = runInNewContext(
      'let latestRequest = 0; let latestFrame; let queue = Promise.resolve();' + handler + '({ drain: () => queue });',
      { self, segment: ({ id }: { id: number }) => requests.push(id) },
    );
    self.onmessage({ data: { id: 1, key: 'a', rgba: new Uint8Array([255, 0, 0, 255]) } });
    self.onmessage({ data: { id: 2, key: 'a' } });
    self.onmessage({ data: { id: 3, key: 'a' } });
    await drain();
    expect(requests).toEqual([3]);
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
