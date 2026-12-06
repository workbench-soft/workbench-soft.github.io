import { afterEach, describe, expect, it, vi } from 'vitest';
import { v2EditorFixture } from './document-v2-editor-fixture';
import { v2Layer } from './document-v2-fixture';

const peers: ReturnType<typeof v2EditorFixture>[] = [];
afterEach(async () => {
  for (const peer of peers.splice(0)) await peer.dispose();
});
const fixture = (options: Parameters<typeof v2EditorFixture>[0] = {}) => {
  const value = v2EditorFixture(options);
  peers.push(value);
  return value;
};

describe('Actual v2 editor connection commands and projection', () => {
  it('retains authoritative result pixels, editable text and original off-canvas sources', async () => {
    const f = fixture();
    await f.mount();
    const text = {
      value: 'Editable',
      font: 'Unavailable font',
      color: '#112233',
      x: -5,
      y: 1,
      sx: 1,
      sy: 1,
      size: 12,
      bold: true,
      italic: false,
    };
    const source = new Uint8ClampedArray([10, 20, 30, 255, 40, 50, 60, 255]);
    const ticket = f.commands().document!.begin('result');
    const complete = f.commands().document!.commit(ticket, {
      results: [
        {
          layerId: v2Layer,
          region: { x: 0, y: 0, w: 1, h: 1 },
          pixels: new Uint8ClampedArray([7, 8, 9, 255]),
          object: {
            text,
            objectLayer: true,
            originalRaster: {
              pixels: source,
              width: 2,
              height: 1,
              bounds: { x: 0, y: 0, w: 2, h: 1 },
              matrix: [1, 0, 0, 1, -5, 0],
            },
          },
        },
      ],
    });
    source.fill(0);
    expect(await complete).toBe(true);
    await vi.waitFor(() => expect(f.view().layers[0]!.object?.text).toEqual(text));
    expect(Array.from(f.pixels().slice(0, 4))).toEqual([7, 8, 9, 255]);
    expect(Array.from(f.view().layers[0]!.originalPixels!)).toEqual([10, 20, 30, 255, 40, 50, 60, 255]);
    expect(f.stageAsset).toHaveBeenCalledTimes(2);
    expect(f.drafts()).toBe(0);
    expect(f.errors).not.toHaveBeenCalled();
  });
});
