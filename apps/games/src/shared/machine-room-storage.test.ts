import { describe, expect, it } from 'vitest';
import { loadRoom, saveRoom, type RoomStorage } from '../../worker/machine-room-storage.ts';
import { levelBlueprint } from './machine-levels.ts';

class MemoryStorage implements RoomStorage {
  readonly values = new Map<string, unknown>();
  writes: Record<string, unknown>[] = [];
  fail = false;

  async get(keys: string[]) {
    return new Map(
      keys.filter((key) => this.values.has(key)).map((key) => [key, structuredClone(this.values.get(key))]),
    );
  }

  async put(entries: Record<string, unknown>) {
    if (this.fail) throw new Error('Storage unavailable');
    this.writes.push(structuredClone(entries));
    for (const [key, value] of Object.entries(entries)) this.values.set(key, structuredClone(value));
  }
}

describe('Kinetic room storage', () => {
  it('backs up legacy data, migrates once and reloads the same state', async () => {
    const storage = new MemoryStorage();
    const legacy = { design: levelBlueprint(0), rev: 8, level: 0, won: true };
    await storage.put(legacy);
    const record = await loadRoom(storage);
    expect(record).toEqual({ schemaVersion: 1, ...legacy });
    expect(storage.values.get('room-legacy-backup')).toEqual(legacy);
    expect(storage.writes.at(-1)).toEqual({ 'room-v1': record, ...legacy, 'room-run-checkpoint-v1': null });
    const count = storage.writes.length;
    expect(await loadRoom(storage)).toEqual(record);
    expect(storage.writes).toHaveLength(count);
  });

  it('recovers later legacy writes after a rollback', async () => {
    const storage = new MemoryStorage();
    const first = await loadRoom(storage);
    await storage.put({ rev: first.rev + 1, won: true });
    expect(await loadRoom(storage)).toEqual({ ...first, rev: first.rev + 1, won: true });
    expect(storage.values.get('room-v1')).toEqual(await loadRoom(storage));
  });

  it('rejects corrupt or unsupported saved data without overwriting it', async () => {
    const storage = new MemoryStorage();
    await storage.put({ 'room-v1': { schemaVersion: 99 } });
    await expect(loadRoom(storage)).rejects.toThrow('Unsupported or invalid Kinetic room record');
    expect(storage.writes).toHaveLength(1);
    expect(storage.values.get('room-v1')).toEqual({ schemaVersion: 99 });
  });

  it('does not replace a newer saved revision with a stale mirror', async () => {
    const storage = new MemoryStorage();
    const first = await loadRoom(storage);
    await saveRoom(storage, { ...first, rev: 10 });
    await storage.put({ rev: 9 });
    await expect(loadRoom(storage)).rejects.toThrow('Stale Kinetic room mirror');
    expect(storage.values.get('room-v1')).toEqual({ ...first, rev: 10 });
  });

  it('preserves the last saved record if a subsequent write fails', async () => {
    const storage = new MemoryStorage();
    const first = await loadRoom(storage);
    storage.fail = true;
    await expect(saveRoom(storage, { ...first, rev: 1 })).rejects.toThrow('Storage unavailable');
    expect(await loadRoom(storage)).toEqual(first);
  });
});
