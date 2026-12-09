// Presentation-only capability: no provider, service, document or upload is created.
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { SharedRoomControls } from '../src/paint/ui/SharedRoomControls.tsx';
import { registerSharedRoomControls } from '../src/paint/collaboration/shared-room-port.ts';
import { generationHistoryFixture } from './paint-browser-generation-history-fixture.mjs';

let state = Object.freeze({ mode: 'local', busy: false });
let candidate = null;
const listeners = new Set();
const calls = [];
const update = (next) => {
  state = Object.freeze(next);
  for (const listener of listeners) listener();
};
const shared = (role = 'owner', epoch = 2) =>
  update({
    mode: 'shared',
    busy: false,
    role,
    documentVersion: 2,
    epoch,
    canCheckpoint: false,
    canReplaceGeneration: false,
  });
const port = {
  ...generationHistoryFixture({ calls, shared, state: () => state }),
  getSnapshot: () => state,
  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  preview: async () => ({ id: 'preview', name: 'Local artwork', width: 2, height: 2, layers: 1, bytes: 16 }),
  create: async () => {},
  join: async () => {},
  invite: async () => ({}),
  members: async () => [],
  invites: async () => [],
  updateMember: async () => {},
  revokeMember: async () => {},
  revokeInvite: async () => {},
  recoveries: async () => [
    {
      id: 'stale-draft',
      projectName: 'Saved resized drawing',
      pendingOperations: 2,
      reason: 'generation',
      epoch: 1,
      latestEpoch: 2,
    },
    ...(candidate ? [candidate] : []),
  ],
  retryGeneration: async (id) => {
    calls.push(['retryGeneration', id]);
    shared();
  },
  recoverGenerationDraft: async (id) => {
    calls.push(['recoverGenerationDraft', id]);
    shared('viewer', 2);
  },
  discardGenerationDraft: async (id, requestId) => {
    calls.push(requestId ? ['discardGenerationDraft', id, requestId] : ['discardGenerationDraft', id]);
    candidate = null;
  },
  recover: async (id) => {
    calls.push(['recover', id]);
    shared('viewer', 1);
  },
  resume: async (id) => {
    calls.push(['resume', id]);
  },
  forget: async () => {},
  openCurrent: async (id) => {
    calls.push(['openCurrent', id]);
    shared();
  },
};
const root = createRoot(document.querySelector('header'));
root.render(createElement(SharedRoomControls, { target: document }));
const dispose = registerSharedRoomControls(document, port);
window.paintGenerations = {
  calls: () => [...calls],
  resetRetained: port.resetRetained,
  showDraft: (retryable, discardable, rejected) => {
    candidate = {
      id: 'replacement-draft',
      projectName: 'Saved replacement',
      pendingOperations: 0,
      generationDraft: { reason: 'resize', retryable, discardable, ...(rejected ? { rejected, requestId: 'rejected-request' } : {}) },
    };
    update({ mode: 'local', busy: false });
  },
  change: (patch) => update({ ...state, ...patch }),
  dispose: () => {
    dispose();
    root.unmount();
  },
};
