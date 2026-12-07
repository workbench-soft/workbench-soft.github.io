import { describe, expect, it } from 'vitest';
import {
  isObjectLayer,
  objectAtPoint,
  objectMetadata,
  sourceForObject,
} from '../paint/engine/smart-object-layers';
import { layerMetadata } from '../../public/paint/modules/project-format.js';

function canvas(opaque: (x: number, y: number) => boolean) {
  return {
    width: 100,
    height: 100,
    getContext: () => ({
      getImageData: (x: number, y: number, w: number, h: number) => {
        const data = new Uint8ClampedArray(w * h * 4);
        for (let i = 0; i < w * h; i++) {
          data[i * 4 + 3] = opaque(x + (i % w), y + Math.floor(i / w)) ? 255 : 0;
        }
        return { data };
      },
    }),
  } as unknown as HTMLCanvasElement;
}

const base = {
  id: 1,
  name: 'Artwork',
  visible: true,
  locked: false,
  opacity: 1,
  objectSourceKey: 'source',
  canvas: canvas(() => true),
};
const object = {
  id: 2,
  name: 'Renamed Medusa',
  visible: true,
  locked: false,
  opacity: 1,
  objectLayer: true,
  objectOrigin: 'source',
  canvas: canvas((x, y) => x === 20 && y >= 20 && y <= 40),
};
const bounds = () => ({ x: 20, y: 20, w: 1, h: 21 });

describe('Smart object layer reuse', () => {
  it('picks existing objects on a stroke or nearby transparent gap', () => {
    expect(objectAtPoint([base, object], 20, 30, bounds)).toBe(object);
    expect(objectAtPoint([base, object], 24, 30, bounds)).toBe(object);
    expect(objectAtPoint([base, object], 60, 60, bounds)).toBeNull();
  });

  it('does not select hidden or occluded objects', () => {
    expect(objectAtPoint([base, { ...object, visible: false }], 20, 30, bounds)).toBeNull();
    expect(objectAtPoint([object, base], 20, 30, bounds)).toBeNull();
    expect(objectAtPoint([base, { ...object, opacity: 0 }], 20, 30, bounds)).toBeNull();
    expect(objectAtPoint([base, object], 24, 30)).toBeNull();
  });

  it('returns to the exact source even after layer reordering', () => {
    const other = { ...base, id: 3, objectSourceKey: 'other' };
    expect(sourceForObject([other, object, base], object)).toBe(base);
    expect(sourceForObject([base, other, object], object)).toBe(base);
    expect(sourceForObject([base, object], null)).toBeNull();
  });

  it('does not substitute unrelated layers for a hidden or deleted explicit source', () => {
    const other = { ...base, id: 3, objectSourceKey: 'other' };
    expect(sourceForObject([other, object], object)).toBeNull();
    expect(sourceForObject([{ ...base, visible: false }, other, object], object)).toBeNull();
  });

  it('recognizes older selection layers and preserves metadata on reload', () => {
    const legacy = { ...object, objectLayer: undefined, objectOrigin: undefined, name: 'Artwork selection' };
    expect(isObjectLayer(legacy)).toBe(true);
    expect(sourceForObject([base, legacy], legacy)).toBe(base);
    expect(objectMetadata(legacy)).toEqual({ objectLayer: true });
    expect(isObjectLayer({ ...legacy, objectLayer: false })).toBe(false);
    expect(layerMetadata({ ...object, locked: false, blend: 'source-over' })).toMatchObject({
      objectLayer: true,
      objectOrigin: 'source',
    });
    expect(objectMetadata(base)).toEqual({ objectSourceKey: 'source' });
  });
});
