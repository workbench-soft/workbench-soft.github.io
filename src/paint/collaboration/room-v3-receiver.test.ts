import { describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { createRoomV3Receiver } from './room-v3-receiver';
import { identity, roomV3Fixture } from './room-v3-fixture';
import { readDocumentV3 } from './document-v3-read';
import { decodeRoomBytes } from './room-bytes';
import { limits } from '../../../apps/paint/src/protocol';

describe('Paint v3 atomic peer projection', () => {
  it('receives real Yjs deltas, preserves source pixels, and publishes a full recovery snapshot', async () => {
    const f = await roomV3Fixture();
    const publish = vi.fn<Parameters<typeof createRoomV3Receiver>[0]['publish']>();
    const ensureAssets = vi.fn(async () => {});
    const receiver = createRoomV3Receiver({ identity, ensureAssets, readAsset: f.read, publish });
    await receiver.state(f.state(1));
    const initial = publish.mock.calls[0]![0].document;
    await receiver.update(f.edit(1));
    const [corrected, state] = publish.mock.calls[1]!;
    expect(corrected.document.documentVersion).toBe(3);
    expect(corrected.document.layers[0]!.colorCorrection).toEqual(f.local);
    expect(corrected.document.layers[0]!.pixels).toBe(initial.layers[0]!.pixels);
    expect(corrected.document.layers[0]!.pixels).toEqual(new Uint8ClampedArray(f.pixels));
    expect(f.read.mock.calls.map(([digest]) => digest)).toEqual([f.digest, f.stack.records[0]!.mask!.asset]);
    const recovered = new Y.Doc();
    Y.applyUpdate(recovered, decodeRoomBytes(state.update, limits.documentBytes));
    expect(readDocumentV3(recovered).correction).toEqual(readDocumentV3(f.doc).correction);
    recovered.destroy();
    await receiver.update(f.edit(2, null));
    expect(publish.mock.calls[2]![0].document.layers[0]!.colorCorrection).toBeUndefined();
    expect(publish.mock.calls[2]![0].document.layers[0]!.pixels).toBe(initial.layers[0]!.pixels);
    expect(f.read).toHaveBeenCalledTimes(2);
    receiver.dispose();
    f.doc.destroy();
  });

  it('keeps the last valid projection on corruption, gaps and wrong-version states', async () => {
    const f = await roomV3Fixture();
    const publish = vi.fn();
    const receiver = createRoomV3Receiver({ identity, ensureAssets: async () => {}, readAsset: f.read, publish });
    await receiver.state(f.state(1));
    const message = f.edit(1);
    const digest = f.stack.records[0]!.mask!.asset;
    const bytes = f.assets.get(digest)!;
    f.assets.set(
      digest,
      bytes.map((byte) => byte ^ 1),
    );
    await expect(receiver.update(message)).rejects.toThrow('identity mismatch');
    expect(receiver.current()?.revision).toBe(1);
    expect(publish).toHaveBeenCalledOnce();
    await expect(receiver.update({ ...message, revision: 3 })).rejects.toMatchObject({ code: 'operation' });
    await expect(receiver.state({ ...f.state(2), documentVersion: 2 })).rejects.toMatchObject({ code: 'access' });
    f.assets.set(digest, bytes);
    await receiver.update(message);
    expect(receiver.current()?.revision).toBe(2);
    await expect(receiver.update(message)).rejects.toMatchObject({ code: 'operation' });
    receiver.dispose();
    f.doc.destroy();
  });

  it('never publishes an asset preparation cancelled during leave', async () => {
    const f = await roomV3Fixture();
    let release!: () => void;
    const publish = vi.fn();
    const ensureAssets = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    const receiver = createRoomV3Receiver({ identity, ensureAssets, readAsset: f.read, publish });
    const pending = receiver.state(f.state(1));
    const rejected = expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    await vi.waitFor(() => expect(ensureAssets).toHaveBeenCalledOnce());
    receiver.dispose();
    release();
    await rejected;
    expect(publish).not.toHaveBeenCalled();
    expect(receiver.current()).toBeNull();
    f.doc.destroy();
  });
});
