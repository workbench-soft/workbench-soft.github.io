import * as Y from 'yjs';
import type { State } from '../../../apps/paint/src/protocol';
import { createRoomBaseReader } from './room-assets-reader';
import type { PreparedRoom, RoomDocument } from './room-project-types';
import type { StoredRoom, StoredRoomAsset } from './room-storage-types';

export function preparedRoom(
  record: StoredRoom,
  doc: Y.Doc,
  state: State | null,
  document: RoomDocument,
  assets: Map<string, StoredRoomAsset>,
): PreparedRoom {
  const base = createRoomBaseReader(document, assets);
  let disposed = false;
  return {
    record,
    doc,
    state,
    readBase: base.readBase,
    dispose() {
      if (disposed) return;
      disposed = true;
      base.dispose();
      doc.destroy();
    },
  };
}
