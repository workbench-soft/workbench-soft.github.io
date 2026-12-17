// Integration-test configuration only: the shipped editor never offers an endpoint selector.
import { installSharedRooms, uninstallSharedRooms } from '../src/paint/collaboration/install-shared-rooms.ts';
import { createSharedRoomCoordinator } from '../src/paint/collaboration/room-coordinator.ts';
import { createRoomApi } from '../src/paint/collaboration/room-api.ts';
import { getEditorStatus } from '../src/paint/collaboration/editor-status.ts';
import { getSharedRoomControls } from '../src/paint/collaboration/shared-room-port.ts';
import { getPresenceParticipants } from '../src/paint/collaboration/presence-participants.ts';
import { authorizedRecords } from './paint-browser-authenticated-records.mjs';
import { authorizedDocument, authorizedServerDocument } from './paint-browser-authenticated-document.mjs';
import { authorizedSource, invokeAuthorizedPort } from './paint-browser-authenticated-source.mjs';
import { installAuthorizedSockets } from './paint-browser-authenticated-sockets.mjs';
import { authorizedV3ServerDocument } from './paint-browser-authenticated-v3-document.mjs';
import { roomV3Rollout } from '../src/paint/collaboration/room-v3-rollout.ts';

const sendPresence = installAuthorizedSockets();
window.paintAuthorized = {
  async install(origin, enableV3 = false, automatic = false) {
    await uninstallSharedRooms(document);
    const rollout = roomV3Rollout({
      PUBLIC_PAINT_ENABLE_V3: enableV3 ? 'true' : 'false',
      PUBLIC_PAINT_CREATE_V3_ROOMS: enableV3 === true ? 'true' : 'false',
      PUBLIC_PAINT_ENABLE_V3_GENERATIONS: enableV3 ? 'true' : 'false',
    });
    installSharedRooms(document, {
      create: () =>
        createSharedRoomCoordinator({
          target: document,
          api: createRoomApi({ origin }),
          ...(rollout ? { v3: { ...rollout, origin } } : {}),
        }),
      automatic,
    });
  },
  controls: () => getSharedRoomControls(document).getSnapshot()?.getSnapshot(),
  status: () => getEditorStatus(document).getSnapshot(),
  participants: () => getPresenceParticipants(document).getSnapshot(),
  source: authorizedSource,
  document: authorizedDocument,
  serverDocument: authorizedServerDocument,
  v3ServerDocument: authorizedV3ServerDocument,
  sendPresence,
  invoke: invokeAuthorizedPort,
  records: authorizedRecords,
};
