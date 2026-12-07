import { admitRoomV3Draft, type RoomV3CorrectionDraft, type RoomV3DraftIdentity } from './room-v3-draft';
import { admitRoomV3RasterDraft, type RoomV3RasterDraft } from './room-v3-raster-draft';
import { roomObject } from './room-load-values';

export type RoomV3CommandDraft = RoomV3CorrectionDraft | RoomV3RasterDraft;

export function admitRoomV3Command(raw: unknown, identity: RoomV3DraftIdentity) {
  if (roomObject(raw).version === 2) return { kind: 'raster' as const, value: admitRoomV3RasterDraft(raw, identity) };
  return { kind: 'correction' as const, value: admitRoomV3Draft(raw, identity) };
}
