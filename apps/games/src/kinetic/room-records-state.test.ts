import { describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { rememberRecords, roomRecords } from './room-records-state.ts';
import { receiveMemberUpdate } from './room-member-update.ts';
import { receiveSnapshotMessage, sendSnapshot, snapshotProgress } from './room-snapshot-actions.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));

const member = { participantId: '11111111-1111-4111-8111-111111111111', role: 'editor' as const };
const id = '22222222-2222-4222-8222-222222222222';

function editor() {
  const sent: string[] = [];
  const socket = { readyState: 1, send: (value: string) => sent.push(value) };
  const s = {
    connected: true,
    socket,
    member: { ...member },
    invalidate: vi.fn<() => void>(),
  } as unknown as EditorState;
  return { s, sent };
}

describe('Kinetic room records on the client', () => {
  it('keeps valid activity and snapshots and reads older rooms as empty', () => {
    const { s } = editor();
    expect(roomRecords(s)).toEqual({ activity: [], snapshots: [] });
    rememberRecords(s, {
      activity: [
        { who: 1, role: 'owner', op: 'put', rev: 3, at: 5 },
        { who: 'x', op: 'put', rev: 1 },
      ],
      snapshots: [
        { id, name: 'Ramp', who: 0, at: 4, rev: 2, level: -1 },
        { id: 'bad', name: '', who: 0 },
      ],
    });
    expect(roomRecords(s).activity).toHaveLength(1);
    expect(roomRecords(s).snapshots).toEqual([{ id, name: 'Ramp', who: 0, at: 4, rev: 2, level: -1 }]);
    rememberRecords(s, {});
    expect(roomRecords(s)).toEqual({ activity: [], snapshots: [] });
  });

  it('follows a role change for its own participant only', () => {
    const { s } = editor();
    expect(receiveMemberUpdate(s, { t: 'member', member: { ...member, role: 'viewer' } })).toBe(true);
    expect(s.member?.role).toBe('viewer');
    receiveMemberUpdate(s, { t: 'member', member: { participantId: id, role: 'owner' } });
    expect(s.member).toEqual({ ...member, role: 'viewer' });
    expect(receiveMemberUpdate(s, { t: 'state' })).toBe(false);
  });

  it('shows each step of a save, then the translated result', () => {
    const { s, sent } = editor();
    expect(sendSnapshot(s, { op: 'save', name: 'Ramp' })).toBe(true);
    const command = JSON.parse(sent[0]!);
    expect(command).toMatchObject({ t: 'room-snapshot', v: 1, op: 'save', name: 'Ramp' });
    expect(snapshotProgress(s)).toMatchObject({ busy: true, status: 'Saving snapshot…' });
    receiveSnapshotMessage(s, { t: 'room-snapshot-result', commandId: command.commandId, ok: true, op: 'save' });
    expect(snapshotProgress(s)).toMatchObject({ busy: false, status: 'Snapshot saved.' });
    sendSnapshot(s, { op: 'restore', id, expectedRev: 3 });
    const restore = JSON.parse(sent[1]!);
    receiveSnapshotMessage(s, {
      t: 'room-snapshot-result',
      commandId: restore.commandId,
      ok: false,
      reason: 'running',
    });
    expect(snapshotProgress(s).status).toBe('Stop the machine first.');
    const offline = editor();
    offline.s.connected = false;
    expect(sendSnapshot(offline.s, { op: 'save', name: 'Ramp' })).toBe(false);
    expect(snapshotProgress(offline.s).status).toBe('Not connected. Try again once the room is connected.');
  });
});
