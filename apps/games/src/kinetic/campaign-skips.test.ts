// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { CURATED_CAMPAIGN } from '../shared/machine-curated-campaign.ts';
import { readSkips, skipMission, unskipMission } from './campaign-skips.ts';
import { runOutcome } from './run-outcome-model.ts';

const [first, second] = CURATED_CAMPAIGN;

describe('campaign skips', () => {
  beforeEach(() => localStorage.clear());

  it('stores curated skips once, newest last, and announces the change', () => {
    let events = 0;
    window.addEventListener('kinetic-campaign-updated', () => events++, { once: true });
    expect(skipMission(first!.id)).toBe(true);
    expect(skipMission(second!.id)).toBe(true);
    expect(skipMission(first!.id)).toBe(true);
    expect(readSkips()).toEqual([second!.id, first!.id]);
    expect(events).toBe(1);
    unskipMission(second!.id);
    expect(readSkips()).toEqual([first!.id]);
  });

  it('refuses generated levels and ignores damaged storage', () => {
    expect(skipMission(5)).toBe(false);
    localStorage.setItem('kinetic-campaign-skips-v1', '{"bad":1}');
    expect(readSkips()).toEqual([]);
    localStorage.setItem('kinetic-campaign-skips-v1', JSON.stringify([first!.id, 7, 'x']));
    expect(readSkips()).toEqual([first!.id]);
  });

  it('keeps the skip when storage is full', () => {
    const storage = {
      getItem: () => '[]',
      setItem: () => {
        throw new Error('quota');
      },
    } as unknown as Storage;
    expect(skipMission(first!.id, storage)).toBe(false);
  });
});

describe('run outcome', () => {
  const base = { level: first!.id, won: false, goalProgress: [] as number[] };
  it('names pending objectives after a timeout only', () => {
    const outcome = runOutcome({ ...base, phase: 'timeout' });
    expect(outcome?.reason).toBe('timeout');
    expect(outcome!.pending.length).toBe(outcome!.total);
    expect(runOutcome({ ...base, phase: 'paused' })).toBeNull();
    expect(runOutcome({ ...base, phase: 'timeout', won: true })).toBeNull();
    const done = runOutcome({ ...base, phase: 'timeout', goalProgress: [0] });
    expect(done!.done).toBe(1);
  });
});
