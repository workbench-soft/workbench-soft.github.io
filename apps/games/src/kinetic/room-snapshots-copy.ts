import { defineCopy } from './i18n/define.ts';
import { roomSnapshotsA } from './i18n/room-snapshots-a.ts';
import { roomSnapshotsB } from './i18n/room-snapshots-b.ts';
import { roomSnapshotsC } from './i18n/room-snapshots-c.ts';

export type RoomSnapshotsCopy = {
  title: string;
  name: string;
  save: string;
  saving: string;
  saved: string;
  empty: string;
  auto: string;
  restore: string;
  restoreLabel: string;
  fork: string;
  forkLabel: string;
  confirm: string;
  confirmRestore: string;
  cancel: string;
  restoring: string;
  forking: string;
  noticeRestoring: string;
  noticeRestored: string;
  reasons: { forbidden: string; running: string; conflict: string; missing: string; invalid: string };
  offline: string;
  forkFailed: string;
};

const en: RoomSnapshotsCopy = {
  title: 'Named snapshots',
  name: 'Snapshot name',
  save: 'Save snapshot',
  saving: 'Saving snapshot…',
  saved: 'Snapshot saved.',
  empty: 'No snapshots yet.',
  auto: 'Before restoring “{name}”',
  restore: 'Restore',
  restoreLabel: 'Restore {name}',
  fork: 'Open as new workshop',
  forkLabel: 'Open {name} as a new private workshop',
  confirm: 'Restore “{name}” for everyone in the room? The current design is saved as a snapshot first.',
  confirmRestore: 'Confirm restore',
  cancel: 'Cancel',
  restoring: 'Restoring snapshot…',
  forking: 'Opening a new workshop…',
  noticeRestoring: '{who} is restoring “{name}”. The design changes for everyone.',
  noticeRestored: '{who} restored “{name}”. The previous design is in the snapshot list.',
  reasons: {
    forbidden: 'The room rules do not let you do this.',
    running: 'Stop the machine first.',
    conflict: 'The design just changed. Try again.',
    missing: 'This snapshot is gone.',
    invalid: 'The room did not accept this snapshot request.',
  },
  offline: 'Not connected. Try again once the room is connected.',
  forkFailed: 'Could not open a new workshop. Try again.',
};

export const roomSnapshotsCopy = defineCopy('kinetic-room-snapshots', en, {
  ...roomSnapshotsA,
  ...roomSnapshotsB,
  ...roomSnapshotsC,
});
