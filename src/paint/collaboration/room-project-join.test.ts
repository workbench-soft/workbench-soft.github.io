import { describe, expect, it, vi } from 'vitest';
import { createSharedRoom, joinSharedRoom } from './room-project';
import { roomInvitationUrl } from './room-invitation';
import { roomProjectFixture } from './room-project-service-fixture';
import { validateRoomDocument } from './room-load-document';

const identity = { name: 'Painter', color: '#123456' };

describe('private invited room loading', () => {
  it('persists a join token before redemption and reuses it after a lost single-use invitation response', async () => {
    const f = roomProjectFixture();
    const owner = await createSharedRoom({ ...f, name: 'Private room', identity, consent: true });
    const invitation = roomInvitationUrl(owner.record.room, f.invite);
    f.flags.failJoinAfterAccept = true;
    const onRecord = vi.fn(async () => {});
    await expect(joinSharedRoom({ ...f, invitation, identity, onRecord })).rejects.toMatchObject({ code: 'network' });
    const pending = [...f.records.values()].find((record) => record.joinInvite)!;
    expect(pending.joinInvite).toBe(f.invite);
    expect(pending.rejected).toBeUndefined();
    const joined = await joinSharedRoom({ ...f, invitation, identity, onRecord });
    const joins = f.requests.filter((request) => request.path.endsWith('/join'));
    expect(joins).toHaveLength(2);
    expect(joins.every((request) => request.saved && request.body.token === pending.token)).toBe(true);
    expect(onRecord).toHaveBeenCalledTimes(2);
    expect(joined.record.id).toBe(pending.id);
    expect(joined.record.joinInvite).toBeUndefined();
    expect(f.records.get(pending.id)?.joinInvite).toBeUndefined();
    expect(f.members.size).toBe(2);
    const assetRequests = f.requests.filter((request) => request.path.includes('/assets/') && request.method === 'GET');
    expect(assetRequests).toHaveLength(1);
    expect(assetRequests[0].authorization).toBe('Bearer ' + pending.token);
    const layer = validateRoomDocument(joined.doc).layers[0];
    expect([...joined.readBase(layer.id, { x: 0, y: 0, w: 1, h: 1 })]).toEqual([10, 20, 30, 255]);
    joined.dispose();
    owner.dispose();
    f.doc.destroy();
  });

  it('rejects other services and malformed fragments without storage or network side effects', async () => {
    const f = roomProjectFixture();
    for (const invitation of [
      'https://evil.example/paint/#room=' + 'a'.repeat(32) + '&invite=' + 'b'.repeat(64),
      roomInvitationUrl('a'.repeat(32), 'b'.repeat(64)) + '&provider=https://evil.example',
    ])
      await expect(joinSharedRoom({ ...f, invitation, identity })).rejects.toMatchObject({ code: 'invitation' });
    expect(f.requests).toHaveLength(0);
    expect(f.records.size).toBe(0);
    expect(f.storage.save).not.toHaveBeenCalled();
    f.doc.destroy();
  });
});
