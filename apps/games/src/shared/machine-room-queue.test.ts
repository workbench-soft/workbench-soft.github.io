import { describe, expect, it } from 'vitest';
import { RoomQueue } from '../../worker/machine-room-queue.ts';

describe('Kinetic room operation ordering', () => {
  it('does not run a later command or read while a commit is pending', async () => {
    const queue = new RoomQueue();
    const gate = Promise.withResolvers<void>();
    const events: string[] = [];
    const first = queue.run(async () => {
      events.push('write');
      await gate.promise;
      events.push('committed');
    });
    const second = queue.run(() => events.push('read'));
    await Promise.resolve();
    expect(events).toEqual(['write']);
    gate.resolve();
    await Promise.all([first, second]);
    expect(events).toEqual(['write', 'committed', 'read']);
  });

  it('continues processing after a rejected operation', async () => {
    const queue = new RoomQueue();
    const failed = queue.run(() => {
      throw new Error('Storage unavailable');
    });
    const next = queue.run(() => 42);
    await expect(failed).rejects.toThrow('Storage unavailable');
    expect(await next).toBe(42);
  });
});
