import { defineCopy } from './i18n/define.ts';
import { roomRolesA } from './i18n/room-roles-a.ts';
import { roomRolesB } from './i18n/room-roles-b.ts';
import { roomRolesC } from './i18n/room-roles-c.ts';

export type RoomRolesCopy = {
  title: string;
  refresh: string;
  updated: string;
  failed: string;
  revoke: string;
  revokeLabel: string;
  revokeConfirm: string;
  confirmRevoke: string;
  revoked: string;
  makeViewer: string;
  makeEditor: string;
  makeOwner: string;
  transferConfirm: string;
  confirmTransfer: string;
  confirmGroup: string;
  cancel: string;
  roleChanged: string;
  transferred: string;
  yourRole: string;
};

const en: RoomRolesCopy = {
  title: 'Participants',
  refresh: 'Refresh participants',
  updated: 'Participant list updated.',
  failed: 'Could not update access. Refresh the participant list to check.',
  revoke: 'Revoke',
  revokeLabel: 'Revoke access for {who}',
  revokeConfirm: 'Revoke access for {who} and disconnect them?',
  confirmRevoke: 'Confirm revoke',
  revoked: 'Access revoked.',
  makeViewer: 'Make read-only',
  makeEditor: 'Allow editing',
  makeOwner: 'Make owner',
  transferConfirm: 'Make {who} the owner? You stay in the room as an editor.',
  confirmTransfer: 'Confirm new owner',
  confirmGroup: 'Confirm access change',
  cancel: 'Cancel',
  roleChanged: 'Role changed.',
  transferred: 'Ownership handed over. You are now an editor.',
  yourRole: 'Your role in this room is now: {role}.',
};

export const roomRolesCopy = defineCopy('kinetic-room-roles', en, { ...roomRolesA, ...roomRolesB, ...roomRolesC });
