import { afterEach, describe, expect, it, vi } from 'vitest';
import { prepareSharedV3Surface } from './engine/shared-editor-surface-v3';
import { prepareDocumentV3Projection } from './collaboration/document-v3-projection';
import { readDocumentV3 } from './collaboration/document-v3-read';
import { roomV3Fixture } from './collaboration/room-v3-fixture';
import { sharedSurfaceFixture, sharedSurfaceBlends } from './shared-editor-surface-fixture';

afterEach(() => vi.unstubAllGlobals());

describe('shared v3 surface materialization', () => {
  it('installs editable layer and composition recipes separately from raw raster surfaces', async () => {
    const f = await roomV3Fixture();
    f.edit(1);
    const root = f.doc.getMap('paint:corrections:v3');
    root.set('composition', {
      id: '00000000-0000-4000-8000-000000000099',
      author: f.state(2).member.id,
      stack: { version: 3, records: [{ id: '9'.repeat(32), recipe: f.local.records[0]!.recipe, enabled: true }] },
    });
    const projection = await prepareDocumentV3Projection(readDocumentV3(f.doc), f.read, new AbortController().signal);
    const surface = sharedSurfaceFixture();
    const prepared = prepareSharedV3Surface(projection.document, surface.newLayer, sharedSurfaceBlends, surface);
    expect(prepared.layers[0]!.colorCorrection).toEqual(f.local);
    expect(prepared.compositionCorrection?.records[0]?.id).toBe('9'.repeat(32));
    expect(prepared.layers[0]!.canvas.getContext('2d')!.getImageData(0, 0, 4, 2).data).toEqual(
      new Uint8ClampedArray(f.pixels),
    );
    prepared.layers[0]!.colorCorrection!.records[0]!.recipe.values.exposure = 2;
    expect(projection.document.layers[0]!.colorCorrection!.records[0]!.recipe.values.exposure).toBe(1);
    const allocate = vi.fn(surface.newLayer);
    expect(() =>
      prepareSharedV3Surface({ ...projection.document, compositionCorrection: f.local }, allocate, sharedSurfaceBlends),
    ).toThrow('masks');
    expect(allocate).not.toHaveBeenCalled();
    f.doc.destroy();
  });
});
