import { describe, expect, it, vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import { openRoomV3Journal } from './room-v3-journal';
import { v2Layer } from './document-v2-fixture';
import { readDocumentV3 } from './document-v3-read';

describe('Paint v3 correction session lifecycle', () => {
  it('connects, publishes only saved projections, edits and uses durable Undo/Redo', async () => {
    const f = await v3SessionServiceFixture();
    const session = await openRoomV3Session(f.options);
    await session.connect();
    expect(f.protocols[0]).toEqual(['paint.v3', 'ticket.' + 'c'.repeat(64)]);
    expect(session.status()).toMatchObject({ phase: 'ready', revision: 1, pending: false, canUndo: false });
    const identity = { origin: f.options.origin!, room: f.options.credential.room, memberId: f.options.memberId };
    const journal = await openRoomV3Journal(identity, f.options.journalName);
    expect((await journal.checkpoint(1))?.revision).toBe(1);
    await session.edit({ epoch: 1, revision: 1, target: { kind: 'layer', layerId: v2Layer }, correction: f.local });
    expect(session.status()).toMatchObject({ phase: 'ready', revision: 2, pending: false, canUndo: true });
    expect((await journal.checkpoint(1))?.revision).toBe(2);
    expect(readDocumentV3(f.doc).correction.layers[0]!.stack).toEqual(f.stack);
    await session.undo();
    expect(session.status()).toMatchObject({ revision: 3, canUndo: false, canRedo: true });
    expect(readDocumentV3(f.doc).correction.layers).toEqual([]);
    await session.redo();
    expect(session.status()).toMatchObject({ revision: 4, canUndo: true, canRedo: false });
    expect(readDocumentV3(f.doc).correction.layers[0]!.stack).toEqual(f.stack);
    expect(f.requests).toHaveLength(3);
    expect((await journal.checkpoint(1))?.revision).toBe(4);
    expect(await journal.read()).toBeUndefined();
    journal.close();
    await session.close();
    f.doc.destroy();
  });

  it('automatically reconciles the exact pending command after a lost response and full reopen', async () => {
    const f = await v3SessionServiceFixture();
    let session = await openRoomV3Session(f.options);
    await session.connect();
    f.loseResponse();
    await expect(
      session.edit({ epoch: 1, revision: 1, target: { kind: 'layer', layerId: v2Layer }, correction: f.local }),
    ).rejects.toMatchObject({ code: 'network' });
    expect(session.status()).toMatchObject({ phase: 'offline', pending: true });
    await session.close();
    session = await openRoomV3Session(f.options);
    await session.connect();
    expect(session.status()).toMatchObject({ phase: 'ready', revision: 2, pending: false, canUndo: true });
    expect(f.requests).toEqual([f.requests[0], f.requests[0]]);
    expect(f.receipts.size).toBe(1);
    f.revoke();
    await vi.waitFor(() => expect(session.status().phase).toBe('blocked'));
    expect(session.status().canUndo).toBe(false);
    await expect(session.undo()).rejects.toThrow('aborted');
    await session.close();
    f.doc.destroy();
  });
});
