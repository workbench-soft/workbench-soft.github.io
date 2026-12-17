import { describe, expect, it, vi } from 'vitest';
import { missionDataLoader, untilMissionData } from './mission-data.ts';

type Lists = Parameters<typeof missionDataLoader>[0];
const empty = (): Lists => [[], []] as unknown as Lists;
const full = [[{ title: 'a' }], [{ id: -2 }]] as unknown as Lists;

describe('mission data loader', () => {
  it('fills the shared lists in place once', async () => {
    const lists = empty();
    const load = vi.fn<() => Promise<Lists>>(async () => full);
    const loader = missionDataLoader(lists, load);
    expect(loader.ready()).toBe(false);
    await Promise.all([loader.load(), loader.load()]);
    await loader.load();
    expect(load).toHaveBeenCalledTimes(1);
    expect(lists[0]).toHaveLength(1);
    expect(lists[1]).toHaveLength(1);
    expect(loader.ready()).toBe(true);
  });

  it('tries again after a failed load', async () => {
    const lists = empty();
    const load = vi.fn<() => Promise<Lists>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(full);
    const loader = missionDataLoader(lists, load);
    await expect(loader.load()).rejects.toThrow('offline');
    await loader.load();
    expect(loader.ready()).toBe(true);
  });

  it('tells the person after each failure and keeps waiting', async () => {
    const failed = vi.fn<() => void>();
    const load = vi.fn<() => Promise<void>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValue();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await untilMissionData(failed, load, async () => undefined);
    expect(failed).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledTimes(2);
  });
});
