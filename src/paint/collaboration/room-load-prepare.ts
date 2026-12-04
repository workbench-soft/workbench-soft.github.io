import * as Y from 'yjs';
import type { State } from '../../../apps/paint/src/protocol';
import type { PreparedRoom, PreparedRoomAssets } from './room-project-types';
import type { StoredRoom } from './room-storage-types';

export function preparedRoom(
  record: StoredRoom,
  doc: Y.Doc,
  state: State | null,
  assets: PreparedRoomAssets,
): PreparedRoom {
  let disposed = false;
  return {
    record,
    doc,
    state,
    documentVersion: record.documentVersion ?? 1,
    readBase: assets.readBase,
    ensureAssets: assets.ensureAssets,
    readAsset: assets.readAsset,
    stageAsset: assets.stageAsset,
    uploadAssets: assets.uploadAssets,
    dispose() {
      if (disposed) return;
      disposed = true;
      assets.dispose();
      doc.destroy();
    },
  };
}
