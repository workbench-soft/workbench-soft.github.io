import { describe, expect, it, vi } from 'vitest';
import { createSharedDocumentEdits } from './engine/shared-document-edits';
import { createRasterTransformCache } from './engine/raster-transform-source';
import type { DocumentV2EditorCommands, DocumentV2Edit } from './collaboration/document-v2-editor-types';
import { sharedCanvas, sharedCanvasLayer } from './shared-canvas-fixture';

function fixture() {
  let state = { width: 2, height: 1, layers: [sharedCanvasLayer()] };
  const commands = {
    access: () => ({ allowed: true, reason: null }),
    begin: vi.fn(() => ({ id: Symbol() })),
    commit: vi.fn<DocumentV2EditorCommands['commit']>(async () => true),
    cancel: vi.fn(),
  };
  const failed = vi.fn(),
    changed = vi.fn(),
    restore = vi.fn((before: typeof state) => {
      state = before;
    });
  const edits = createSharedDocumentEdits({
    active: () => true,
    commands: () => commands,
    snapshot: () => state,
    restore,
    cache: createRasterTransformCache(),
    failed,
    changed,
  });
  return {
    commands,
    edits,
    failed,
    changed,
    restore,
    state: () => state,
    replace: (value: typeof state) => {
      state = value;
    },
  };
}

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
  it('restores the captured base after a synchronous capture failure even when cancellation throws', () => {
    const f = fixture(),
      before = f.state();
    f.edits.begin('result');
    f.replace({ ...before, width: 3 });
    f.commands.cancel.mockImplementationOnce(() => {
      throw new Error('cancel failed');
    });
    expect(f.edits.finish({ ...before })).toBe(true);
    expect(f.state()).toBe(before);
    expect(f.edits.pending).toBe(false);
    expect(f.commands.commit).not.toHaveBeenCalled();
    expect(f.changed).toHaveBeenCalledOnce();
    expect(f.failed.mock.calls[0]![0]).toBeInstanceOf(AggregateError);
  });
  it('retains the completed optimistic canvas for export if asynchronous staging fails', async () => {
    const f = fixture(),
      before = f.state();
    f.edits.begin('result');
    const completed = { ...before, layers: [{ ...before.layers[0]!, canvas: sharedCanvas().canvas }] };
    f.replace(completed);
    f.commands.commit.mockRejectedValueOnce(new Error('storage unavailable'));
    f.edits.finish(before);
    await vi.waitFor(() => expect(f.edits.pending).toBe(false));
    expect(f.state()).toBe(completed);
    expect(f.restore).not.toHaveBeenCalled();
    expect(f.failed).toHaveBeenCalledOnce();
    expect(f.changed).toHaveBeenCalledOnce();
  });
  it('lets queued canonical projection win after a synchronous rollback releases its ticket', () => {
    const f = fixture(),
      before = f.state();
    const remote = { ...before, layers: [{ ...before.layers[0]!, name: 'Peer update' }] };
    f.edits.begin('result');
    f.replace({ ...before, width: 3 });
    // The real controller flushes a queued peer snapshot when cancel releases the draft.
    f.commands.cancel.mockImplementation(() => {
      f.replace(remote);
    });
    f.edits.finish(before);
    expect(f.state()).toBe(remote);
    expect(f.edits.pending).toBe(false);
    expect(f.commands.commit).not.toHaveBeenCalled();
  });
});
