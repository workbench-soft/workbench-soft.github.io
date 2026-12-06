import { describe, expect, it, vi } from 'vitest';
import { sharedCanvas } from './shared-canvas-fixture';
import { documentEditFixture as fixture } from './shared-document-edits-fixture';
import type { DocumentV2Edit } from './collaboration/document-v2-editor-types';

describe('shared engine document tickets', () => {
  it('publishes one completed result and identifies the exact local snapshot for sparse suppression', async () => {
    const f = fixture(),
      before = f.state();
    expect(f.edits.begin('result')).toBe(true);
    expect(f.edits.begin('result')).toBe(false);
    f.replace({ ...before, layers: [{ ...before.layers[0]!, canvas: sharedCanvas().canvas }] });
    expect(f.edits.finish(before)).toBe(true);
    expect(f.edits.published(before)).toBe(true);
    expect(f.edits.published({ ...before })).toBe(false);
    expect(f.edits.finish(before)).toBe(false);
    f.edits.cancel();
    expect(f.commands.cancel).not.toHaveBeenCalled();
    expect(f.commands.commit.mock.calls[0]![1].results).toHaveLength(1);
    await vi.waitFor(() => expect(f.edits.pending).toBe(false));
    expect(f.commands.commit).toHaveBeenCalledOnce();
    expect(f.changed).toHaveBeenCalledOnce();
  });
  it('passes a supplied cropped mask without recapturing or expanding its pixel region', async () => {
    const f = fixture(),
      before = f.state();
    const edit: DocumentV2Edit = {
      results: [
        {
          layerId: before.layers[0]!.layerKey,
          region: { x: 1, y: 0, w: 1, h: 1 },
          pixels: new Uint8ClampedArray([1, 2, 3, 255]),
          mask: new Uint8Array([255]),
          object: null,
        },
      ],
    };
    f.edits.begin('result');
    f.replace({ ...before, width: 100 });
    f.edits.finish(before, edit);
    await vi.waitFor(() => expect(f.edits.pending).toBe(false));
    expect(f.commands.commit.mock.calls[0]![1]).toBe(edit);
    expect(f.failed).not.toHaveBeenCalled();
  });
  it('cancels an unfinished ticket without publishing and allows a later action', () => {
    const f = fixture();
    f.edits.begin('add');
    f.edits.cancel();
    f.edits.cancel();
    expect(f.edits.pending).toBe(false);
    expect(f.commands.cancel).toHaveBeenCalledOnce();
    expect(f.commands.commit).not.toHaveBeenCalled();
    expect(f.edits.begin('add')).toBe(true);
    f.edits.cancel();
  });
});
