import { LIMIT, type Part, type Link } from '../src/shared/machine.ts';
import type { EditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import { TRANSLATE_PARTS, type TranslateParts } from '../src/shared/machine-translate.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { roomWrites, type RoomStorage } from './machine-room-storage.ts';

export const TRANSLATE_ACTOR = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
export const TRANSLATE_ID = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
export const translationParts = (count = 3): Part[] =>
  Array.from({ length: count }, (_, i) => ({
    id: 'part-' + i,
    kind: 'ball',
    x: 100 + (i % 24) * 40,
    y: 200 + Math.floor(i / 24) * 40,
    a: 0.2,
  }));

export const richTranslationParts = (count = LIMIT): Part[] =>
  translationParts(count).map((part, i) => ({
    ...part,
    id: String(i).padStart(48, 'x'),
    kind: 'heavyWinch',
    winchSpeed: 60,
    winchForce: 160,
    winchMinimum: 70,
  }));

export function translation(bases = translationParts(), dx = 10, dy = -5): TranslateParts {
  return { t: TRANSLATE_PARTS, bases: structuredClone(bases), dx, dy };
}

export function translationEnvelope(bases: Part[], expectedRev: number): EditEnvelope {
  return { t: 'edit-command', v: 1, commandId: TRANSLATE_ID, expectedRev, edit: translation(bases) };
}

export class TranslationStorage implements RoomStorage {
  readonly values = new Map<string, unknown>();
  last: Record<string, unknown> = {};
  writes = 0;
  fail = false;
  pending?: Promise<void>;
  started?: () => void;
  async get(keys: string[]) {
    return new Map(keys.filter((key) => this.values.has(key)).map((key) => [key, this.values.get(key)]));
  }
  async put(entries: Record<string, unknown>) {
    this.writes++;
    this.started?.();
    await this.pending;
    if (this.fail) throw new Error('Storage unavailable');
    this.last = structuredClone(entries);
    for (const [key, value] of Object.entries(this.last)) this.values.set(key, value);
  }
}

export async function translationRoom(
  count = 3,
  parts = translationParts(count),
  links: Link[] = [{ id: 'spring', from: parts[0].id, to: parts[1].id, length: 40 }],
) {
  const storage = new TranslationStorage();
  const record: RoomRecord = {
    schemaVersion: 1,
    design: { parts, links },
    rev: 5,
    level: -1,
    won: false,
  };
  for (const [key, value] of Object.entries(roomWrites(record))) storage.values.set(key, structuredClone(value));
  const session = new MachineRoomSession(storage);
  await session.load();
  return { session, storage, envelope: translationEnvelope(parts, record.rev) };
}
