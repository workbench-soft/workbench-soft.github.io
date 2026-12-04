// Presentation-only capability: no provider, service, document or upload is created.
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { SharedRoomControls } from '../src/paint/ui/SharedRoomControls.tsx';
import { registerSharedRoomControls } from '../src/paint/collaboration/shared-room-port.ts';

let state = Object.freeze({ mode: 'local', busy: false });
let retained = true;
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
  discardGenerationDraft: async (id) => {
    calls.push(['discardGenerationDraft', id]);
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
  checkpoint: async () => {
    calls.push(['checkpoint']);
    shared('owner', state.epoch + 1);
  },
  generations: async () => ({
    epoch: state.epoch ?? 2,
    revision: 10,
    retained: retained
      ? [
          {
            epoch: (state.epoch ?? 2) - 1,
            revision: 8,
            expiresAt: 2000000000000,
            reason: 'resize',
            width: 640,
            height: 480,
            layers: 3,
          },
        ]
      : [],
  }),
  recoverGeneration: async (epoch) => {
    calls.push(['recoverGeneration', epoch]);
    shared('viewer', epoch);
  },
  restoreGeneration: async (epoch) => {
    calls.push(['restoreGeneration', epoch]);
    shared('editor', state.epoch + 1);
  },
  retireGeneration: async (epoch) => {
    calls.push(['retireGeneration', epoch]);
    retained = false;
  },
};
const root = createRoot(document.querySelector('header'));
root.render(createElement(SharedRoomControls, { target: document }));
const dispose = registerSharedRoomControls(document, port);
window.paintGenerations = {
  calls: () => [...calls],
  showDraft: (retryable) => {
    candidate = {
      id: 'replacement-draft',
      projectName: 'Saved replacement',
      pendingOperations: 0,
      generationDraft: { reason: 'resize', retryable },
    };
    update({ mode: 'local', busy: false });
  },
  change: (patch) => update({ ...state, ...patch }),
  dispose: () => {
    dispose();
    root.unmount();
  },
};
