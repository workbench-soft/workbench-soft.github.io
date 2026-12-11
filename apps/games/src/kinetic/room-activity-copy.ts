import { defineCopy } from './i18n/define.ts';
import { roomActivityA } from './i18n/room-activity-a.ts';
import { roomActivityB } from './i18n/room-activity-b.ts';
import { roomActivityC } from './i18n/room-activity-c.ts';

export type RoomActivityCopy = {
  title: string;
  empty: string;
  you: string;
  guest: string;
  former: string;
  member: string;
  roles: { owner: string; editor: string; viewer: string };
  revision: string;
  ops: {
    put: string;
    edit: string;
    delete: string;
    link: string;
    unlink: string;
    move: string;
    arrange: string;
    paste: string;
    undo: string;
    redo: string;
    restore: string;
    other: string;
  };
};

const en: RoomActivityCopy = {
  title: 'Room activity',
  empty: 'No edits yet.',
  you: 'You',
  guest: 'Guest',
  former: 'Former member',
  member: 'Member {n}',
  roles: { owner: 'Owner', editor: 'Editor', viewer: 'Viewer' },
  revision: 'revision {rev}',
  ops: {
    put: 'Added a part',
    edit: 'Changed a part',
    delete: 'Removed parts',
    link: 'Connected parts',
    unlink: 'Removed a connection',
    move: 'Moved parts',
    arrange: 'Arranged parts',
    paste: 'Pasted parts',
    undo: 'Undid an edit',
    redo: 'Redid an edit',
    restore: 'Restored a snapshot',
    other: 'Edited the design',
  },
};

export const roomActivityCopy = defineCopy('kinetic-room-activity', en, {
  ...roomActivityA,
  ...roomActivityB,
  ...roomActivityC,
});
