import { afterEach, describe, expect, it, vi } from 'vitest';
import { CheckpointBudget, FAST_CHECKPOINTS_PER_DAY, SLOW_CHECKPOINT_MS } from './machine-checkpoint-budget.ts';
import { checkpointHooks } from './machine-room-checkpoint-hooks.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { MachinePeers } from './machine-peers.ts';
import type { RoomQueue } from './machine-room-queue.ts';

const DAY = 24 * 60 * 60 * 1000;
const START = Date.UTC(2026, 11, 10, 1);

afterEach(() => vi.restoreAllMocks());

describe('Per-room checkpoint write budget', () => {
  it('allows the fast cadence, then one checkpoint per slow interval', () => {
    const budget = new CheckpointBudget();
    let now = START;
    for (let i = 0; i < FAST_CHECKPOINTS_PER_DAY; i++, now += 4000) expect(budget.take(now)).toBe(true);
    const last = now - 4000;
    expect(budget.take(now)).toBe(false);
    expect(budget.take(last + SLOW_CHECKPOINT_MS - 1)).toBe(false);
    expect(budget.take(last + SLOW_CHECKPOINT_MS)).toBe(true);
    expect(budget.take(last + SLOW_CHECKPOINT_MS + 4000)).toBe(false);
  });

  it('bounds a full day of continuous running', () => {
    const budget = new CheckpointBudget();
    let saved = 0;
    for (let now = START - (START % DAY); now < START - (START % DAY) + DAY; now += 4000) if (budget.take(now)) saved++;
    expect(saved).toBeLessThanOrEqual(FAST_CHECKPOINTS_PER_DAY + DAY / SLOW_CHECKPOINT_MS);
    // Unbudgeted, 4-second checkpoints write 21,600 times a day.
    expect(saved).toBeLessThan(21_600 / 6);
  });

  it('resets at 00:00 UTC', () => {
    const budget = new CheckpointBudget();
    for (let i = 0; i < FAST_CHECKPOINTS_PER_DAY; i++) budget.take(START + i);
    expect(budget.take(START + FAST_CHECKPOINTS_PER_DAY)).toBe(false);
    expect(budget.take(START - (START % DAY) + DAY)).toBe(true);
  });

  it('skips periodic room checkpoints over budget but never transitions', async () => {
    let now = START;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    const session = {
      sim: { clock: { runId: 1 }, won: false, running: true },
      checkpoint: vi.fn<() => Promise<void>>(async () => {}),
      transition: vi.fn<() => Promise<void>>(async () => {}),
    } as unknown as MachineRoomSession;
    const queue = { run: async (task: () => Promise<void>) => task() } as unknown as RoomQueue;
    const peers = { broadcast: vi.fn<(value: unknown) => void>(), sockets: () => [] } as unknown as MachinePeers;
    const hooks = () => checkpointHooks(session, peers, queue, vi.fn<() => void>(), vi.fn<() => void>());
    for (let i = 0; i < FAST_CHECKPOINTS_PER_DAY; i++, now += 4000) {
      expect(hooks().checkpoint?.()).toBe(true);
      await Promise.resolve();
    }
    expect(hooks().checkpoint?.()).toBe(false);
    hooks().changed();
    await Promise.resolve();
    expect(session.checkpoint).toHaveBeenCalledTimes(FAST_CHECKPOINTS_PER_DAY);
    expect(session.transition).toHaveBeenCalledOnce();
  });
});
