import { afterEach, describe, expect, it, vi } from 'vitest';
import { IDBObjectStore } from 'fake-indexeddb';
import { LocalRun } from './local-run.ts';
import { LocalRunPersistence } from './local-run-persistence.ts';
import { persistedRunProject } from './local-run-persistence-fixture.ts';
import { openLocalRuns } from './local-run-storage.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('Durable local Step and speed', () => {
  it('reopens Edit speed and then an exact paused Step from IndexedDB', async () => {
    const { draft, factory } = await persistedRunProject();
    const run = new LocalRun(draft),
      persistence = new LocalRunPersistence();
    await persistence.load(run);
    run.setSpeed(2);
    const committed = await persistence.save(run);
    const db = await openLocalRuns(factory);
    expect(committed).toMatchObject({ schemaVersion: 2, controlRev: 1, timing: { speed: 2 } });
    expect(await db.read(draft.id)).toEqual(committed);
    db.close();
    const restored = new LocalRun(draft),
      reopening = new LocalRunPersistence();
    expect(await reopening.load(restored)).toBeUndefined();
    expect(restored.speed).toBe(2);
    expect(restored.controlRev).toBe(1);
    restored.step();
    await reopening.save(restored);
    const next = new LocalRun(draft);
    expect(await new LocalRunPersistence().load(next)).toContain('restored paused');
    expect(next.tick).toBe(1);
    expect(next.live).toEqual(restored.live);
    expect(next.timing()).toEqual(restored.timing());
    expect(next.controlRev).toBe(2);
  });
  it('preserves the previous checkpoint on an aborted write and allows an explicit retry', async () => {
    const { draft, factory } = await persistedRunProject();
    const run = new LocalRun(draft),
      persistence = new LocalRunPersistence();
    await persistence.load(run);
    run.step();
    await persistence.save(run);
    run.setSpeed(0.25);
    const original = IDBObjectStore.prototype.put;
    const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, value) {
      const request = original.call(this, value);
      this.transaction.abort();
      return request;
    });
    await expect(persistence.save(run)).rejects.toThrow('aborted');
    put.mockRestore();
    const db = await openLocalRuns(factory),
      saved = await db.read(draft.id);
    expect(saved).toMatchObject({ schemaVersion: 2, controlRev: 1, timing: { speed: 1 }, checkpoint: { tick: 1 } });
    db.close();
    await persistence.save(run);
    const restored = new LocalRun(draft);
    await new LocalRunPersistence().load(restored);
    expect(restored.speed).toBe(0.25);
    expect(restored.tick).toBe(1);
  });
  it('refuses a competing tab without replacing the winning speed or checkpoint', async () => {
    const { draft } = await persistedRunProject();
    const a = new LocalRun(draft),
      b = new LocalRun(draft),
      pa = new LocalRunPersistence(),
      pb = new LocalRunPersistence();
    await pa.load(a);
    await pb.load(b);
    a.setSpeed(0.5);
    b.step();
    await pa.save(a);
    await expect(pb.save(b)).rejects.toThrow('Another tab');
    await expect(pb.save(b)).rejects.toThrow('Reload');
    const restored = new LocalRun(draft);
    await new LocalRunPersistence().load(restored);
    expect(restored.phase).toBe('edit');
    expect(restored.speed).toBe(0.5);
    expect(restored.controlRev).toBe(1);
  });
});
