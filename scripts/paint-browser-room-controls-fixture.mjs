// UI-only test capability. It creates no room, provider, network request or durable document.
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { PaintHeaderContents } from '../src/paint/ui/PaintHeader.tsx';
import { SharedRoomControls } from '../src/paint/ui/SharedRoomControls.tsx';
import { registerSharedRoomControls } from '../src/paint/collaboration/shared-room-port.ts';

let state = Object.freeze({ mode: 'local', busy: false });
let revision = 0;
let stale = false;
let dispose;
let invitations = [];
let members = ['owner', 'editor', 'viewer'].map((role) => ({ id: `${role}-member`, role, expiresAt: 2000000000000 }));
let recoveries = [
  { id: 'rejected', projectName: 'Rejected artwork', pendingOperations: 2, reason: 'access' },
  { id: 'offline', projectName: 'Offline artwork', pendingOperations: 1, reason: 'network' },
];
const listeners = new Set();
const calls = [];
function update(next) {
  state = Object.freeze(next);
  for (const listener of listeners) listener();
}
const port = {
  getSnapshot: () => state,
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  async preview() {
    calls.push(['preview']);
    return { id: `preview-${++revision}`, name: 'Local artwork', width: 960, height: 600, layers: 3, bytes: 2048 };
  },
  async create(input) {
    calls.push(['create', input]);
    if (stale) {
      stale = false;
      throw { code: 'changed', message: 'secret-transport-error' };
    }
    update({ mode: 'shared', busy: false, role: 'owner', projectName: input.name });
  },
  async join(invitation, identity) {
    calls.push(['join', invitation, identity]);
    if (invitation === 'invalid') throw { code: 'invitation', message: 'secret-transport-error' };
    update({ mode: 'shared', busy: false, role: 'viewer', projectName: 'Joined artwork' });
  },
  async invite(role, seconds) {
    calls.push(['invite', role, seconds]);
    const invite = { id: `${role}-${invitations.length}`, role, expiresAt: 2000000000000 };
    invitations.push(invite);
    return { ...invite, url: `https://workbench-soft.com/paint/#room=${'a'.repeat(32)}&invite=${'b'.repeat(64)}` };
  },
  async invites() {
    return [...invitations];
  },
  async members() {
    return [...members];
  },
  async updateMember(id, role) {
    calls.push(['updateMember', id, role]);
    members = members.map((member) => (member.id === id ? { ...member, role } : member));
  },
  async revokeMember(id) {
    calls.push(['revokeMember', id]);
    members = members.filter((member) => member.id !== id);
  },
  async revokeInvite(id) {
    calls.push(['revokeInvite', id]);
    invitations = invitations.filter((invite) => invite.id !== id);
  },
  async recoveries() {
    return [...recoveries];
  },
  async recover(id) {
    calls.push(['recover', id]);
    update({ mode: 'shared', busy: false, role: 'viewer' });
  },
  async resume(id) {
    calls.push(['resume', id]);
    update({ mode: 'shared', busy: false, role: 'editor' });
  },
  async forget(id) {
    calls.push(['forget', id]);
    recoveries = recoveries.filter((item) => item.id !== id);
  },
};
createRoot(document.querySelector('header')).render(
  createElement(PaintHeaderContents, {
    sharedProject: createElement(SharedRoomControls, { target: document }),
  }),
);
window.paintRoomControls = {
  attach: () => {
    dispose = registerSharedRoomControls(document, port);
  },
  withdraw: () => dispose?.(),
  local: () => update({ mode: 'local', busy: false }),
  stale: () => {
    stale = true;
  },
  calls: () => [...calls],
};
