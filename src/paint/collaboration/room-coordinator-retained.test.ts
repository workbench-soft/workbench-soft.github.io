import { describe, expect, it } from 'vitest';
import { roomGenerationFixture } from './room-generation-service-fixture';
import { coordinatorFixture } from './room-coordinator-fixture';
import { persistRoomGeneration } from './room-generation-persist';
import { submitRoomGeneration } from './room-generation-submit';
import { createSharedRoomCoordinator } from './room-coordinator';

describe('retained server generation export', () => {
  it('detaches before local preparation and retains the current cache while attaching previous artwork read-only', async () => {
    const f = await roomGenerationFixture(),
      control = coordinatorFixture(),
      editor = control.editor();
    const historical = structuredClone(f.prepared.state!);
    const latest = await submitRoomGeneration({ ...f, record: await persistRoomGeneration(f) });
    const record = latest.record;
    latest.dispose();
    const request = f.api.room;
    f.api.room = async (credential, path, method, body) => {
      if (path === '/generations' && (!method || method === 'GET'))
        return {
          v: 1,
          epoch: 2,
          revision: 2,
          retained: [
            {
              epoch: 1,
              revision: 1,
              expiresAt: Date.now() + 60_000,
              reason: 'checkpoint',
              width: 2,
              height: 2,
              layers: 1,
            },
          ],
        };
      if (path === '/generations/1') return historical;
      return request(credential, path, method, body);
    };
    let attached = false;
    const attach = editor.attach.getMockImplementation()!;
    editor.attach.mockImplementation((...args) => {
      attached = true;
      return attach(...args);
    });
    editor.detach.mockImplementation(() => {
      attached = false;
    });
    editor.prepare.mockImplementation(async () => {
      if (attached) throw new Error('An editor is already attached.');
    });
    const room = await createSharedRoomCoordinator({
      target: editor.target,
      api: f.api,
      storage: f.storage,
      locks: control.locks,
    });
    await room.port.resume!(record.id);
    const before = structuredClone(f.records.get(record.id));
    await room.port.recoverGeneration!(1);
    expect(room.port.getSnapshot()).toMatchObject({
      mode: 'shared',
      role: 'viewer',
      epoch: 1,
      canReplaceGeneration: false,
    });
    expect(editor.detach).toHaveBeenCalledOnce();
    expect(editor.attach).toHaveBeenCalledTimes(2);
    expect(editor.commands().access('brush').allowed).toBe(false);
    expect(f.records.get(record.id)).toMatchObject({
      document: before!.document,
      epoch: 2,
      pending: before!.pending,
      active: false,
    });
    expect(control.held.size).toBe(1);
    await room.dispose();
    expect(control.held.size).toBe(0);
    f.prepared.dispose();
    f.doc.destroy();
  });
});
