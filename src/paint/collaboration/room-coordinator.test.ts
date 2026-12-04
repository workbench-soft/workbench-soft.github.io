import { describe, expect, it } from 'vitest';
import { createSharedRoomCoordinator } from './room-coordinator';
import { coordinatorFixture } from './room-coordinator-fixture';

describe('shared room coordination', () => {
  it('opens rejected artwork only for recovery without network or cached queue mutations', async () => {
    const fixture = coordinatorFixture(),
      editor = fixture.editor();
    const room = await createSharedRoomCoordinator({ ...fixture, target: editor.target });
    await room.port.recover!(fixture.record.id);
    expect(room.port.getSnapshot()).toMatchObject({ mode: 'shared', role: 'viewer', busy: false });
    expect(editor.commands().access('brush').allowed).toBe(false);
    expect(fixture.request).not.toHaveBeenCalled();
    expect(fixture.storage.save).not.toHaveBeenCalled();
    await room.dispose();
    expect(editor.detach).toHaveBeenCalledOnce();
    expect(fixture.held.size).toBe(0);
    expect(fixture.records.get(fixture.record.id)).toEqual(fixture.record);
    expect(fixture.storage.close).not.toHaveBeenCalled();
  });
  it('rejects a second tab before attaching or mutating the cached document', async () => {
    const fixture = coordinatorFixture(),
      a = fixture.editor(),
      b = fixture.editor();
    const first = await createSharedRoomCoordinator({ ...fixture, target: a.target });
    const second = await createSharedRoomCoordinator({ ...fixture, target: b.target });
    await first.port.recover!(fixture.record.id);
    await expect(second.port.recover!(fixture.record.id)).rejects.toMatchObject({ code: 'tab' });
    expect(second.port.getSnapshot()).toMatchObject({ mode: 'local', error: 'tab', busy: false });
    expect(b.attach).not.toHaveBeenCalled();
    await first.dispose();
    await second.port.recover!(fixture.record.id);
    expect(b.attach).toHaveBeenCalledOnce();
    await second.dispose();
  });
  it('cannot attach a delayed recovery after coordinator teardown', async () => {
    const fixture = coordinatorFixture(),
      editor = fixture.editor();
    let finish!: () => void;
    const delayed = new Promise<void>((resolve) => {
      finish = resolve;
    });
    editor.prepare.mockImplementationOnce(() => delayed);
    const room = await createSharedRoomCoordinator({ ...fixture, target: editor.target });
    const opening = room.port.recover!(fixture.record.id);
    const failure = expect(opening).rejects.toMatchObject({ code: 'operation' });
    await expect.poll(() => editor.prepare.mock.calls.length).toBe(1);
    const closing = room.dispose();
    finish();
    await Promise.all([failure, closing]);
    expect(editor.attach).not.toHaveBeenCalled();
    expect(fixture.held.size).toBe(0);
    expect(fixture.storage.save).not.toHaveBeenCalled();
  });
});
