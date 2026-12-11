import { describe, expect, it } from 'vitest';
import { saveCommand, snapshotRoom, fetchCommand } from './machine-room-snapshot-fixture.ts';
import { policyCommand } from './machine-room-policy-fixture.ts';
import { RoomSnapshots, SNAPSHOT_INDEX_KEY, snapshotKey } from './machine-room-snapshot-store.ts';
import { snapshotName } from '../src/shared/machine-room-records.ts';

describe('Kinetic named snapshots (N02)', () => {
  it('saves in two rows and lists name, who and when without ids', async () => {
    const { storage, owner, editor, send, last, rows, view, states } = await snapshotRoom();
    await send(owner, saveCommand('  Before   ramp\u0007 '));
    expect(last(owner)).toMatchObject({ t: 'room-snapshot-result', op: 'save', ok: true, rev: 5 });
    expect(rows()).toBe(2);
    expect(Object.keys(storage.last).toSorted()).toEqual([SNAPSHOT_INDEX_KEY, snapshotKey(0)].toSorted());
    expect(states.count).toBe(1);
    const [listed] = view(editor).snapshots;
    expect(listed).toMatchObject({ who: 1, role: 'owner', name: 'Before ramp', rev: 5, level: -1 });
    expect(listed).not.toHaveProperty('self');
    expect(view(owner).snapshots[0]).toMatchObject({ self: true });
    const owners = (owner.deserializeAttachment() as { member: { participantId: string } }).member.participantId;
    expect(JSON.stringify(view(editor))).not.toContain(owners);
  });

  it('keeps at most 8, reusing the oldest slot in the same put, and survives a restart', async () => {
    const { storage, owner, send, rows, view } = await snapshotRoom();
    for (let n = 1; n <= 9; n++) {
      await send(owner, saveCommand('Draft ' + n));
      expect(rows()).toBe(2);
    }
    const names = view().snapshots.map((entry) => entry.name);
    expect(names).toEqual(['Draft 2', 'Draft 3', 'Draft 4', 'Draft 5', 'Draft 6', 'Draft 7', 'Draft 8', 'Draft 9']);
    expect(storage.last[snapshotKey(0)]).toMatchObject({ name: 'Draft 9' });
    const recovered = new RoomSnapshots();
    await recovered.ready(storage);
    expect(recovered.list().map((entry) => entry.name)).toEqual(names);
  });

  it('lists and fetches with no writes', async () => {
    const { storage, owner, editor, send, last, view, snapshots } = await snapshotRoom();
    await send(owner, saveCommand('Kept'));
    const writes = storage.writes;
    view(editor);
    await send(editor, fetchCommand(snapshots.list()[0]!.id));
    expect(last(editor)).toMatchObject({ t: 'room-snapshot-design', level: -1, design: { parts: [{ id: 'ball' }] } });
    await send(editor, fetchCommand(crypto.randomUUID()));
    expect(last(editor)).toMatchObject({ ok: false, reason: 'missing' });
    expect(storage.writes).toBe(writes);
  });

  it('follows the reset rule: viewers never save, editors only while editors may reset', async () => {
    const { session, storage, owner, editor, viewer, send, last } = await snapshotRoom();
    await send(viewer, saveCommand('Viewer'));
    expect(last(viewer)).toMatchObject({ ok: false, reason: 'forbidden' });
    await send(editor, saveCommand('Editor'));
    expect(last(editor)).toMatchObject({ ok: true });
    await send(owner, policyCommand(session, { reset: 'owner' }));
    const writes = storage.writes;
    await send(editor, saveCommand('Again'));
    expect(last(editor)).toMatchObject({ ok: false, reason: 'forbidden' });
    expect(storage.writes).toBe(writes);
  });

  it('rejects names that are empty, too long or not text', async () => {
    const { owner, send, last } = await snapshotRoom();
    await send(owner, saveCommand('x'.repeat(41)));
    expect(last(owner)).toMatchObject({ ok: false, reason: 'invalid' });
    expect(snapshotName('<b>Ramp</b>')).toBe('bRamp/b');
    expect(snapshotName('​ \n')).toBeUndefined();
    expect(snapshotName('🙂'.repeat(40))).toBe('🙂'.repeat(40));
  });
});
