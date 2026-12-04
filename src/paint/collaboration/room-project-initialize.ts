import * as Y from 'yjs';
import { SharedRoomFailure } from './room-api';
import { encodeRoomBytes } from './room-bytes';
import { loadRoomAssets } from './room-assets';
import { validateRoomDocument } from './room-load-document';
import { serverInfo } from './room-load-state';
import { roomKeys, roomObject } from './room-load-values';
import { savePreparedRecord } from './room-project-record';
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
    updatedAt: Date.now(),
  });
}

async function initialize(context: RoomPreparation) {
  const { api, storage, record } = context;
  if (!record.initializationId || record.member?.role !== 'owner') throw new SharedRoomFailure('access');
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, record.document);
    const document = validateRoomDocument(doc);
    const assets = await loadRoomAssets({ storage, record, document });
    for (const asset of assets.values()) await api.asset(record, asset.digest, document.header, asset.bytes);
    const ack = roomObject(
      await api.room(record, '/initialize', 'POST', {
        v: 1,
        id: record.initializationId,
        update: encodeRoomBytes(record.document),
      }),
    );
    roomKeys(ack, ['v', 'type', 'id', 'revision', 'durable']);
    if (
      ack.v !== 1 ||
      ack.type !== 'ack' ||
      ack.id !== record.initializationId ||
      ack.durable !== true ||
      !Number.isSafeInteger(ack.revision) ||
      (ack.revision as number) < Math.max(1, record.revision)
    )
      throw new SharedRoomFailure('operation');
    await savePreparedRecord(context, {
      ...record,
      initialized: true,
      revision: ack.revision as number,
      confirmed: { revision: ack.revision as number, document: new Uint8Array(record.document) },
      updatedAt: Date.now(),
    });
  } finally {
    doc.destroy();
  }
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
    const info = serverInfo(await api.json('/rooms', 'POST', { v: 1, room, token, name }), context.record);
    if (info.member.role !== 'owner') throw new SharedRoomFailure('access');
    await remember(context, info);
    if (!info.initialized) await initialize(context);
  } else if (!context.record.initialized) {
    await remember(context, serverInfo(await api.room(context.record, '/session'), context.record));
  }
  if (!context.record.initialized) throw new SharedRoomFailure('operation');
}
