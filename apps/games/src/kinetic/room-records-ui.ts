import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import { RoomActivity } from '../components/kinetic/RoomActivity.tsx';
import { RoomSnapshots } from '../components/kinetic/RoomSnapshots.tsx';
import { roomRecords } from './room-records-state.ts';
import { sendSnapshot, snapshotProgress } from './room-snapshot-actions.ts';
import { policyPermits } from './room-policy-state.ts';
import { supportsMembership } from './member-connect.ts';
import { localRoom } from './local-route.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string>();

/** The room's activity and named snapshots, under the author's own history. */
export function updateRoomRecords(s: EditorState) {
  const target = el('room-records-panel');
  if (!target) return;
  const { activity, snapshots } = roomRecords(s);
  const { busy, status } = snapshotProgress(s);
  const shared = s.connected && !localRoom(s.room);
  // Saving and restoring follow the owner's reset rule; the room checks it again.
  const canSave = shared && policyPermits(s, 'reset');
  const canRestore = canSave && !s.running;
  const canFork = shared && s.member?.role !== 'viewer' && supportsMembership(new URL(location.href));
  const now = Date.now();
  const key = JSON.stringify([
    shared,
    activity,
    snapshots,
    busy,
    status,
    canSave,
    canRestore,
    canFork,
    (now / 60_000) | 0,
  ]);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  if (!shared) {
    render(null, target);
    return;
  }
  render(
    h('div', { class: 'room-records' }, [
      h(RoomActivity, { entries: activity, now }),
      h(RoomSnapshots, {
        snapshots,
        now,
        canSave,
        canRestore,
        canFork,
        busy,
        status,
        onSave: (name: string) => sendSnapshot(s, { op: 'save', name }),
        onRestore: (id: string) => sendSnapshot(s, { op: 'restore', id, expectedRev: s.revision?.rev ?? -1 }),
        onFork: (id: string) => sendSnapshot(s, { op: 'fetch', id }),
      }),
    ]),
    target,
  );
}
