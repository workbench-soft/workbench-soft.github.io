import { describe, expect, it } from 'vitest';
import { createV3Membership, joinV3Membership } from './room-v3-membership';
import { resumeV3Membership } from './room-v3-membership-resume';
import { readDocumentV3 } from './document-v3-read';
import { roomInvitationUrl } from './room-invitation';
import { recoverV3Projection } from './room-v3-recovery';
import { v3MembershipFixture } from './room-v3-membership-fixture';

describe('durable v3 room membership', () => {
  it('stages source and owner-bound initial corrections before network, then retries the exact lost ACK', async () => {
    const f = await v3MembershipFixture();
    try {
      await expect(
        createV3Membership(f, { name: 'Private art', identity: f.identity, source: f.source, consent: false as true }),
      ).rejects.toMatchObject({ code: 'operation' });
      expect(f.requests).toHaveLength(0);
      f.loseResponse('/initialize');
      await expect(
        createV3Membership(f, { name: 'Private art', identity: f.identity, source: f.source, consent: true }),
      ).rejects.toMatchObject({ code: 'network' });
      const records = await f.storage.list();
      expect(records).toHaveLength(1);
      const saved = records[0]!;
      expect(saved.initialization?.author).toBe(f.owner.id);
      expect(saved.initialized).toBe(false);
      const recovered = await recoverV3Projection(saved, f.storage, f, new AbortController().signal);
      expect(recovered.pending).toBe(true);
      expect(recovered.projection.document.layers[0]?.colorCorrection).toEqual(f.source.layers[0]!.colorCorrection);
      expect(recovered.projection.document.compositionCorrection).toEqual(f.source.compositionCorrection);
      const ready = await resumeV3Membership(f, saved.id);
      expect(ready).toMatchObject({
        id: saved.id,
        room: saved.room,
        token: saved.token,
        initialized: true,
        revision: 1,
      });
      const initializations = f.requests.filter((request) => request.path.endsWith('/initialize'));
      expect(initializations).toHaveLength(2);
      expect(initializations[0]).toEqual(initializations[1]);
      const snapshot = readDocumentV3(f.doc);
      expect(snapshot.raster.layers[0]?.createdBy).toBe(f.owner.id);
      expect([...snapshot.entries.values()].every((entry) => entry.author === f.owner.id)).toBe(true);
      expect(snapshot.entries.size).toBe(2);
      expect(f.assets.size).toBe(2);
      expect((await f.storage.get(saved.id))?.initialization).toBeDefined();
    } finally {
      f.storage.close();
      f.doc.destroy();
    }
  });

  it('reuses a persisted join token across lost responses and removes the invitation secret after redemption', async () => {
    const f = await v3MembershipFixture();
    try {
      const owner = await createV3Membership(f, {
        name: 'Artwork',
        identity: f.identity,
        source: f.source,
        consent: true,
      });
      const invitation = roomInvitationUrl(owner.room, 'b'.repeat(64), 3);
      f.loseResponse('/join');
      await expect(joinV3Membership(f, { invitation, identity: f.identity, consent: true })).rejects.toMatchObject({
        code: 'network',
      });
      const pending = (await f.storage.list()).find((record) => record.invitation)!;
      expect(pending.invitation).toBe('b'.repeat(64));
      const ready = await joinV3Membership(f, { invitation, identity: f.identity, consent: true });
      expect(ready.id).toBe(pending.id);
      expect(ready.member?.id).toBe(f.editor.id);
      expect(ready.invitation).toBeUndefined();
      expect((await f.storage.get(ready.id))?.invitation).toBeUndefined();
      expect(await f.storage.list()).toHaveLength(2);
      const requests = f.requests.filter((request) => request.path.endsWith('/join'));
      expect(requests).toHaveLength(2);
      expect(requests[0]).toEqual(requests[1]);
      expect((await joinV3Membership(f, { invitation, identity: f.identity, consent: true })).id).toBe(ready.id);
      expect(f.requests.filter((request) => request.path.endsWith('/join'))).toHaveLength(2);
    } finally {
      f.storage.close();
      f.doc.destroy();
    }
  });
});
