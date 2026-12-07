import type * as Y from 'yjs';
import type { PaintRoom } from './room';
import type { MemberRecord } from './record';
import { validateV2 } from './schema-v2';
import { validateV3 } from './schema-v3';
import { transitionV2 } from './transition-v2';
import { transitionV3 } from './transition-v3';

export async function admitVersionedCommit(
  room: PaintRoom,
  candidate: Y.Doc,
  member: MemberRecord,
  body: Record<string, unknown>,
) {
  const record = room.required();
  if (record.documentVersion === 3) {
    const schema = validateV3(candidate, record.assets, record.epoch!);
    const before = record.initialized ? validateV3(room.doc, record.assets, record.epoch!) : null;
    const puts = await transitionV3(room, candidate, before, schema, member, body);
    return { schema, before, puts };
  }
  const schema = validateV2(candidate, record.assets, record.epoch!);
  const before = record.initialized ? validateV2(room.doc, record.assets, record.epoch!) : null;
  const puts = await transitionV2(room, candidate, before, schema, member, body);
  return { schema, before, puts };
}
