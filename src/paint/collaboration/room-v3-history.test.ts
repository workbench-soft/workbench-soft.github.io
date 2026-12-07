import { describe, expect, it } from 'vitest';
import { correctionHistoryFixture } from './room-v3-history-fixture';
import { readDocumentV3 } from './document-v3-read';
import { sendRoomV3Correction } from './room-v3-send-correction';

describe('Paint v3 persistent author-local Undo/Redo', () => {
  it('undoes and redoes successive guarded corrections with new edit identities after reopen', async () => {
    const f = await correctionHistoryFixture();
    const a = (await f.prepare(1))!;
    const b = await f.commit(a.draft);
    const second = (await f.prepare(2))!;
    await f.commit(second.draft);
    expect(readDocumentV3(f.doc).correction.layers[0]!.stack).toEqual(second.edit.stack);
    await f.reopen();
    const undo = (await f.inverse('undo'))!;
    expect(undo.edit.stack).toEqual(a.edit.stack);
    expect(undo.draft.commit.id).not.toBe(second.draft.commit.id);
    await f.journalPort.enqueue(undo.draft, 'undo');
    f.loseResponse();
    await expect(sendRoomV3Correction({ ...f, journal: f.journalPort })).rejects.toMatchObject({ code: 'network' });
    expect((await f.journalPort.history())?.chains[0]!.cursor).toBe(2);
    await f.reopen();
    const receipt = (await sendRoomV3Correction({ ...f, journal: f.journalPort }))!;
    expect(receipt.revision).toBe(b.revision + 2);
    await f.journalPort.complete(receipt.id, { epoch: 1, revision: receipt.revision });
    expect((await f.journalPort.history())?.chains[0]!.cursor).toBe(1);
    await f.commit((await f.inverse('undo'))!.draft, 'undo');
    expect(readDocumentV3(f.doc).correction.layers).toEqual([]);
    expect(await f.inverse('undo')).toBeNull();
    await f.commit((await f.inverse('redo'))!.draft, 'redo');
    expect(readDocumentV3(f.doc).correction.layers[0]!.stack).toEqual(a.edit.stack);
    await f.commit((await f.inverse('redo'))!.draft, 'redo');
    expect(readDocumentV3(f.doc).correction.layers[0]!.stack).toEqual(second.edit.stack);
    expect(await f.inverse('redo')).toBeNull();
    expect(f.receipts.size).toBe(6);
    f.close();
  });

  it('clears redo after a new edit and refuses an arbitrary edit labelled as undo', async () => {
    const f = await correctionHistoryFixture();
    await f.commit((await f.prepare(1))!.draft);
    const different = (await f.prepare(3))!;
    await expect(f.journalPort.enqueue(different.draft, 'undo')).rejects.toMatchObject({ code: 'conflict' });
    expect(await f.journalPort.read()).toBeUndefined();
    await f.commit((await f.inverse('undo'))!.draft, 'undo');
    expect(await f.inverse('redo')).not.toBeNull();
    await f.commit((await f.prepare(2))!.draft);
    expect(await f.inverse('redo')).toBeNull();
    expect((await f.journalPort.history())?.chains[0]!.steps).toHaveLength(1);
    f.close();
  });
});
