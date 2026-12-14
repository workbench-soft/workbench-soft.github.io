import { describe, expect, it, vi } from 'vitest';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { createSharedRoomCoordinator } from './room-coordinator';
import { coordinatorFixture } from './room-coordinator-fixture';
import { v3MembershipFixture } from './room-v3-membership-fixture';
import { getEditorStatus } from './editor-status';
import { getPresenceParticipants } from './presence-participants';
import type { SharedEditorPort, SharedEditorCommands } from './editor-port';

describe('mixed room coordinator with explicitly enabled v3', () => {
  it('creates, reopens, recovers offline and forgets a v3 room without touching legacy records', async () => {
    const f = await v3MembershipFixture();
    const legacy = coordinatorFixture();
    const target = new EventTarget() as Document;
    const detach = vi.fn();
    let commands: SharedEditorCommands | undefined;
    const attachV3 = vi.fn<NonNullable<SharedEditorPort['attachV3']>>(async (_projection, incoming, guard) => {
      guard();
      commands = incoming;
      return { replace: vi.fn(async () => {}), refresh: vi.fn(), detach };
    });
    registerPaintPort(target, 'collaboration-editor', {
      attachV3,
      busy: () => false,
      prepare: async () => {},
      exportProject: vi.fn(),
    });
    registerPaintPort(target, 'sharing-source', {
      preview: () => ({ id: 'preview', name: 'Paint', width: 4, height: 2, layers: 1, bytes: 32 }),
      capture: () => f.source,
    });
    const coordinator = await createSharedRoomCoordinator({
      target,
      api: legacy.api,
      storage: legacy.storage,
      locks: legacy.locks,
      v3: {
        createRooms: true,
        fetch: f.fetch,
        storage: f.storage,
        websocket: f.websocket,
        journalName: f.journalName,
        assetDatabase: f.assetDatabase,
      },
    });
    const { port } = coordinator;
    const status = getEditorStatus(target);
    const participants = getPresenceParticipants(target);
    try {
      const preview = await port.preview();
      await port.create({ previewId: preview.id, name: 'Shared art', identity: f.identity, consent: true });
      expect(port.getSnapshot()).toMatchObject({
        mode: 'shared',
        documentVersion: 3,
        role: 'owner',
        canCheckpoint: false,
      });
      expect(commands?.correction?.capture()).toEqual({ epoch: 1, revision: 1 });
      expect(participants.getSnapshot()).toMatchObject([{ ...f.identity, self: true }]);
      const [record] = await f.storage.list();
      expect(record?.initialization).toBeUndefined();
      expect(record?.active).toBe(true);
      expect(legacy.request).not.toHaveBeenCalled();
      await status.leave();
      expect((await f.storage.get(record!.id))?.active).toBe(false);
      expect(port.getSnapshot()?.mode).toBe('local');
      expect(participants.getSnapshot()).toBeNull();
      const items = await port.recoveries!();
      expect(items?.map((item) => item.id)).toEqual([record!.id, legacy.record.id]);
      const before = f.requests.length;
      await port.recover!(record!.id);
      expect((await f.storage.get(record!.id))?.active).toBe(true);
      expect(f.requests).toHaveLength(before);
      expect(port.getSnapshot()).toMatchObject({ mode: 'shared', documentVersion: 3, role: 'viewer' });
      expect(commands?.correction).toBeUndefined();
      expect(participants.getSnapshot()).toBeNull();
      expect(commands?.canUndo()).toBe(false);
      await status.leave();
      expect((await f.storage.get(record!.id))?.active).toBe(false);
      await port.resume!(record!.id);
      expect(port.getSnapshot()).toMatchObject({ mode: 'shared', role: 'owner', documentVersion: 3 });
      await status.leave();
      expect((await f.storage.get(record!.id))?.active).toBe(false);
      await port.forget!(record!.id);
      expect(await f.storage.list()).toEqual([]);
      expect(await port.recoveries!()).toMatchObject([{ id: legacy.record.id }]);
      expect(legacy.records.size).toBe(1);
      expect(legacy.held.size).toBe(0);
      expect(detach).toHaveBeenCalledTimes(3);
    } finally {
      await coordinator.dispose();
      f.storage.close();
      f.doc.destroy();
    }
  });
});
