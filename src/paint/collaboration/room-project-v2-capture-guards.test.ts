import { describe, expect, it } from 'vitest';
import { captureRoomGeneration } from './room-project';
import { roomV2Fixture } from './room-project-v2-fixture';
import { readDocumentV2 } from './document-v2-read';

describe('generation capture preconditions', () => {
  it('refuses pending edits, changed checkpoint identity, and a non-owner checkpoint before any request', async () => {
    const f = await roomV2Fixture();
    const previous = readDocumentV2(f.prepared.doc);
    const source = { ...f.source, layers: [{ ...f.source.layers[0], id: previous.layers[0].id }] };
    const context = {
      source,
      previous,
      record: f.prepared.record,
      reason: 'checkpoint' as const,
      stageAsset: f.prepared.stageAsset!,
    };
    const before = f.requests.length;
    await expect(
      captureRoomGeneration({
        ...context,
        record: { ...context.record, pending: [{ id: crypto.randomUUID(), epoch: 1, update: new Uint8Array([0, 0]) }] },
      }),
    ).rejects.toMatchObject({ code: 'changed' });
    await expect(
      captureRoomGeneration({
        ...context,
        record: { ...context.record, member: { ...context.record.member!, role: 'editor' } },
      }),
    ).rejects.toMatchObject({ code: 'access' });
    await expect(
      captureRoomGeneration({
        ...context,
        source: { ...source, layers: [{ ...source.layers[0], id: 'f'.repeat(32) }] },
      }),
    ).rejects.toMatchObject({ code: 'changed' });
    expect(f.requests).toHaveLength(before);
    f.prepared.dispose();
    f.doc.destroy();
  });
});
