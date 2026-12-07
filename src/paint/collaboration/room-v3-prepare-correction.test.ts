import { describe, expect, it, vi } from 'vitest';
import { outboxFixture } from './room-v3-outbox-fixture';
import { prepareRoomV3Correction } from './room-v3-prepare-correction';
import { sendRoomV3Correction } from './room-v3-send-correction';
import { readDocumentV3 } from './document-v3-read';

describe('Paint v3 correction guarded write preparation', () => {
  it('rejects viewers before private asset staging and aborts stale preparations', async () => {
    const f = await outboxFixture();
    await expect(
      prepareRoomV3Correction({
        ...f.options,
        state: { ...f.options.state, member: { ...f.options.state.member, role: 'viewer' } },
      }),
    ).rejects.toThrow('access denied');
    expect(f.stage).not.toHaveBeenCalled();
    let stale = false;
    await expect(
      prepareRoomV3Correction({
        ...f.options,
        assertCurrent: () => {
          if (stale) throw new Error('Stale draft');
        },
        stage: async (asset) => {
          stale = true;
          return f.stage(asset);
        },
      }),
    ).rejects.toThrow('Stale draft');
    expect(readDocumentV3(f.doc).correction.layers).toEqual([]);
    f.doc.destroy();
  });

  it('does not enqueue a no-op, and a failed asset upload cannot send a commit', async () => {
    const f = await outboxFixture();
    expect(await prepareRoomV3Correction({ ...f.options, correction: null })).toBeNull();
    const draft = (await f.prepare())!.draft;
    const journal = await f.journal();
    await journal.enqueue(draft);
    const uploadAssets = vi.fn(async () => {
      throw new Error('Upload unavailable');
    });
    await expect(sendRoomV3Correction({ ...f, journal, uploadAssets })).rejects.toThrow('Upload unavailable');
    expect(f.requests).toEqual([]);
    expect((await journal.read())?.draft).toEqual(draft);
    expect(readDocumentV3(f.doc).correction.layers).toEqual([]);
    journal.close();
    f.doc.destroy();
  });
});
