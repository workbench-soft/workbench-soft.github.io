// UI-only test capability. It creates no room, provider, network request or durable document.
import { createElement, Fragment } from 'react';
import { createRoot } from 'react-dom/client';
import { PaintHeaderContents } from '../src/paint/ui/PaintHeader.tsx';
import { SharedRoomControls } from '../src/paint/ui/SharedRoomControls.tsx';
import { loadUiText } from '../src/paint/ui/ui-text.ts';
import { registerSharedRoomControls } from '../src/paint/collaboration/shared-room-port.ts';
import { roomMembersFixture } from './paint-browser-room-members-fixture.mjs';
import { roomVersionsFixture } from './paint-browser-room-versions-fixture.mjs';
import { roomStatusFixture } from './paint-browser-room-status-fixture.mjs';

let state = Object.freeze({ mode: 'local', busy: false });
let revision = 0;
let stale = false;
let dispose;
let recoveries = [
  { id: 'rejected', projectName: 'Rejected artwork', pendingOperations: 2, reason: 'access' },
  { id: 'offline', projectName: 'Offline artwork', pendingOperations: 1, reason: 'network' },
];
const listeners = new Set();
const calls = [];
const status = roomStatusFixture(calls);
function update(next) {
  state = Object.freeze(next);
  for (const listener of listeners) listener();
}
const port = {
  ...roomMembersFixture(calls),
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
void loadUiText().then(() =>
  createRoot(document.querySelector('header')).render(
    createElement(PaintHeaderContents, {
      sharedProject: createElement(
        Fragment,
        null,
        status.view,
        createElement(SharedRoomControls, { target: document }),
      ),
    }),
  ),
);
window.paintRoomControls = {
  attach: () => {
    dispose = registerSharedRoomControls(document, port);
  },
  withdraw: () => {
    dispose?.();
    status.dispose();
  },
  status: (historical) => status.attach(historical),
  local: () => update({ mode: 'local', busy: false }),
  versions: () => {
    Object.assign(port, roomVersionsFixture());
    update({ mode: 'shared', busy: false, role: 'owner', documentVersion: 2, canCheckpoint: true });
  },
  stale: () => {
    stale = true;
  },
  calls: () => [...calls],
};
