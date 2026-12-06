import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createSharedRoom, joinSharedRoom } from './room-project';
import { roomInvitationUrl } from './room-invitation';
import { roomProjectFixture } from './room-project-service-fixture';
import { appendRoomPixel, roomPixels, roomTestIdentity as identity } from './room-load-fixture';
import { validateRoomDocument } from './room-load-document';

describe('pending join lock handoff', () => {
  it('reloads the cached queue after acquiring the lock instead of overwriting it from the earlier list snapshot', async () => {
    const f = roomProjectFixture();
    const owner = await createSharedRoom({ ...f, name: 'Lock handoff', identity, consent: true });
    const invitation = roomInvitationUrl(owner.record.room, f.invite);
    f.flags.failJoinAfterAccept = true;
    await expect(joinSharedRoom({ ...f, invitation, identity })).rejects.toMatchObject({ code: 'network' });
    const update = appendRoomPixel(owner.doc, validateRoomDocument(owner.doc).layers[0].id, 0);
    const pending = [{ id: crypto.randomUUID(), update }];
    const joined = await joinSharedRoom({
      ...f,
      invitation,
      identity,
      onRecord: async (record) => {
        const latest = await f.storage.get(record.id);
        await f.storage.save({ ...latest!, pending, document: Y.encodeStateAsUpdate(owner.doc) });
      },
    });
    expect(joined.record.pending).toEqual(pending);
    expect(roomPixels(joined).slice(0, 4)).toEqual([255, 0, 0, 255]);
    joined.dispose();
    owner.dispose();
    f.doc.destroy();
  });
});
