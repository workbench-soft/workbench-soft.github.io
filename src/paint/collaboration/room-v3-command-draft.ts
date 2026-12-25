import { admitRoomV3Draft, type RoomV3CorrectionDraft, type RoomV3DraftIdentity } from './room-v3-draft';
import { admitRoomV3RasterDraft, type RoomV3RasterDraft } from './room-v3-raster-draft';
import { admitRoomV3LayerDraft, type RoomV3LayerDraft } from './room-v3-layer-draft';
import { roomObject } from './room-load-values';

export type RoomV3CommandDraft = RoomV3CorrectionDraft | RoomV3RasterDraft | RoomV3LayerDraft;

export function admitRoomV3Command(raw: unknown, identity: RoomV3DraftIdentity) {
  const { version } = roomObject(raw);
  if (version === 2) return { kind: 'raster' as const, value: admitRoomV3RasterDraft(raw, identity) };
  if (version === 3) return { kind: 'layer' as const, value: admitRoomV3LayerDraft(raw, identity) };
  return { kind: 'correction' as const, value: admitRoomV3Draft(raw, identity) };
}
