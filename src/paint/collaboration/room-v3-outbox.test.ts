import { describe, expect, it } from 'vitest';
import { outboxFixture } from './room-v3-outbox-fixture';
import { sendRoomV3Correction } from './room-v3-send-correction';
import { readDocumentV3 } from './document-v3-read';

describe('Paint v3 correction durable outbox', () => {
  it('persists the exact edit, recovers it after reopen and retries a lost durable response without duplicating it', async () => {
    const f = await outboxFixture();
    const prepared = (await f.prepare())!;
    expect(prepared.assets.size).toBe(1);
    let journal = await f.journal();
    await journal.enqueue(prepared.draft);
    expect(JSON.stringify((await journal.read())!.draft)).not.toContain(f.credential.token);
    expect(readDocumentV3(f.doc).correction.layers).toEqual([]);
    journal.close();
    journal = await f.journal();
    f.loseResponse();
    await expect(sendRoomV3Correction({ ...f, journal })).rejects.toMatchObject({ code: 'network' });
    expect(f.revision()).toBe(2);
    expect((await journal.read())?.receipt).toBeUndefined();
    expect(readDocumentV3(f.doc).correction.layers[0]!.stack).toEqual(f.stack);
    journal.close();
    journal = await f.journal();
    const receipt = (await sendRoomV3Correction({ ...f, journal }))!;
    expect(f.requests).toEqual([JSON.stringify(prepared.draft.commit), JSON.stringify(prepared.draft.commit)]);
    expect(f.receipts.size).toBe(1);
    expect(f.revision()).toBe(2);
    expect((await journal.read())?.receipt).toEqual(receipt);
    await expect(journal.complete(receipt.id, { epoch: 1, revision: 1 })).rejects.toMatchObject({ code: 'operation' });
    await journal.complete(receipt.id, { epoch: 1, revision: 2 });
    expect(await journal.read()).toBeUndefined();
    journal.close();
    f.doc.destroy();
  });

  it('rejects competing tab writes, forged drafts, wrong room identity and invalid receipts', async () => {
    const f = await outboxFixture();
    const { draft } = (await f.prepare())!;
    const journal = await f.journal(),
      second = await f.journal();
    await expect(journal.enqueue({ ...draft, memberId: '00000000-0000-4000-8000-000000000009' })).rejects.toMatchObject(
      { code: 'access' },
    );
    await expect(
      journal.enqueue({ ...draft, commit: { ...draft.commit, id: '00000000-0000-4000-8000-000000000009' } }),
    ).rejects.toMatchObject({ code: 'operation' });
    const results = await Promise.allSettled([journal.enqueue(draft), second.enqueue(draft)]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((r) => r.status === 'rejected')).toHaveLength(1);
    await expect(
      sendRoomV3Correction({ ...f, journal, credential: { ...f.credential, room: 'b'.repeat(32) } }),
    ).rejects.toMatchObject({ code: 'access' });
    expect(f.requests).toEqual([]);
    f.badReceipt(true);
    await expect(sendRoomV3Correction({ ...f, journal })).rejects.toMatchObject({ code: 'operation' });
    expect((await journal.read())?.receipt).toBeUndefined();
    f.badReceipt(false);
    expect(await sendRoomV3Correction({ ...f, journal })).toMatchObject({ revision: 2 });
    journal.close();
    second.close();
    f.doc.destroy();
  });
});
