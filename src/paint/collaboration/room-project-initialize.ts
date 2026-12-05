import { SharedRoomFailure } from './room-api';
import { serverInfo } from './room-load-state';
import { savePreparedRecord } from './room-project-record';
import { initializeRoom } from './room-project-upload';
import type { RoomPreparation } from './room-project-types';
import type { RoomInfo } from '../../../apps/paint/src/protocol';

async function remember(context: RoomPreparation, info: RoomInfo) {
  const { joinInvite: _invitation, ...record } = context.record;
  await savePreparedRecord(context, {
    ...record,
    name: info.name,
    member: info.member,
    initialized: info.initialized,
    revision: info.revision,
    documentVersion: info.documentVersion,
    ...(info.documentVersion === 2 ? { epoch: info.epoch } : {}),
    updatedAt: Date.now(),
  });
}

export async function prepareRoomMembership(context: RoomPreparation) {
  const { api } = context;
  if (context.record.joinInvite) {
    let response: unknown;
    try {
      response = await api.json(api.path(context.record, '/join'), 'POST', {
        invite: context.record.joinInvite,
        token: context.record.token,
      });
    } catch (error) {
      if (error instanceof SharedRoomFailure && error.code === 'access')
        throw new SharedRoomFailure('invitation', error.status);
      throw error;
    }
    const info = serverInfo(response, context.record);
    if (info.member.role === 'owner') throw new SharedRoomFailure('access');
    await remember(context, info);
  } else if (context.record.initializationId && !context.record.initialized) {
    const { room, token, name } = context.record;
    const version = context.record.documentVersion === 2 ? { documentVersion: 2 } : {};
    const info = serverInfo(await api.json('/rooms', 'POST', { v: 1, room, token, name, ...version }), context.record);
    if (info.member.role !== 'owner') throw new SharedRoomFailure('access');
    await remember(context, info);
    if (!info.initialized) await initializeRoom(context);
  } else if (!context.record.initialized) {
    await remember(context, serverInfo(await api.room(context.record, '/session'), context.record));
  }
  if (!context.record.initialized) throw new SharedRoomFailure('operation');
}
