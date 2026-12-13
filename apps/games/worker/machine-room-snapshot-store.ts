import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { isBlueprint } from '../src/shared/machine-blueprint-schema.ts';
import { isLevel } from '../src/shared/machine-levels.ts';
import type { Blueprint } from '../src/shared/machine.ts';
import { SNAPSHOT_LIMIT, snapshotName } from '../src/shared/machine-room-records.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const SNAPSHOT_INDEX_KEY = 'room-snapshots-v1';
export const snapshotKey = (slot: number) => 'room-snapshot:' + slot;

/** Index entry; `by` is a participant id and never leaves the server. */
export type SnapshotEntry = {
  id: string;
  slot: number;
  name: string;
  at: number;
  rev: number;
  level: number;
  by?: string;
  auto?: true;
};
export type SavedSnapshot = Omit<SnapshotEntry, 'slot'> & { design: Blueprint };

const whole = (value: unknown, min = 0) => Number.isSafeInteger(value) && (value as number) >= min;
function validEntry(value: unknown): value is SnapshotEntry {
  if (!value || typeof value !== 'object') return false;
  const e = value as SnapshotEntry;
  return (
    isCommandId(e.id) &&
    whole(e.slot) &&
    e.slot < SNAPSHOT_LIMIT &&
    snapshotName(e.name) === e.name &&
    whole(e.at, 1) &&
    whole(e.rev) &&
    isLevel(e.level) &&
    (e.by === undefined || isCommandId(e.by)) &&
    (e.auto === undefined || e.auto === true)
  );
}

export function decodeSnapshotIndex(value: unknown): SnapshotEntry[] {
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > SNAPSHOT_LIMIT ||
    !value.every(validEntry) ||
    new Set(value.map((entry) => entry.id)).size !== value.length ||
    new Set(value.map((entry) => entry.slot)).size !== value.length
  )
    throw new Error('invalid kinetic snapshot index');
  return value;
}

/**
 * Up to 8 named snapshots in fixed slots. A save writes its slot and the index
 * in one put (2 rows); when full, the oldest automatic snapshot, or else the
 * oldest one, gives up its slot, so its value is replaced in that same put.
 */
export class RoomSnapshots {
  private index: SnapshotEntry[] = [];
  private loaded = false;

  list(): readonly SnapshotEntry[] {
    return this.index;
  }

  async ready(storage: RoomStorage) {
    if (this.loaded) return;
    this.index = decodeSnapshotIndex((await storage.get([SNAPSHOT_INDEX_KEY])).get(SNAPSHOT_INDEX_KEY));
    this.loaded = true;
  }

  async save(storage: RoomStorage, snapshot: Omit<SavedSnapshot, 'id'>): Promise<SnapshotEntry> {
    await this.ready(storage);
    let kept = this.index;
    let slot = [...Array(SNAPSHOT_LIMIT).keys()].find((n) => !kept.some((entry) => entry.slot === n));
    if (slot === undefined) {
      const evicted = kept.find((entry) => entry.auto) ?? kept[0]!;
      kept = kept.filter((entry) => entry !== evicted);
      slot = evicted.slot;
    }
    const { design, ...meta } = snapshot;
    const entry: SnapshotEntry = { ...meta, id: crypto.randomUUID(), slot };
    const next = [...kept, entry];
    const { slot: _slot, ...value } = entry;
    await storage.put({ [snapshotKey(slot)]: { ...value, design }, [SNAPSHOT_INDEX_KEY]: next });
    this.index = next;
    return entry;
  }

  /** Reads one snapshot's design; 0 rows written. */
  async read(storage: RoomStorage, id: string): Promise<SavedSnapshot | undefined> {
    await this.ready(storage);
    const entry = this.index.find((item) => item.id === id);
    if (!entry) return;
    const value = (await storage.get([snapshotKey(entry.slot)])).get(snapshotKey(entry.slot)) as SavedSnapshot;
    if (!value || value.id !== id || !isBlueprint(value.design) || value.level !== entry.level) return;
    return { ...entry, design: value.design };
  }
}
