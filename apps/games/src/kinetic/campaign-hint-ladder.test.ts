import { describe, expect, it, vi } from 'vitest';
import { campaignHintLadder, type CampaignHintState } from './campaign-hint-ladder.ts';

function fixture(fetchFinal = vi.fn<(signal: AbortSignal) => Promise<string>>().mockResolvedValue('Construction')) {
  const states: CampaignHintState[] = [];
  const record = vi.fn<(stage: number) => Promise<void>>().mockResolvedValue();
  const ladder = campaignHintLadder(['Concept', 'Direction'], {
    fetchFinal,
    record,
    change: (state) => states.push(state),
  });
  return { ladder, states, record, fetchFinal };
}

describe('Progressive campaign hints', () => {
  it('makes no network request until the third explicit action and records only revealed stages', async () => {
    const { ladder, states, record, fetchFinal } = fixture();
    expect(fetchFinal).not.toHaveBeenCalled();
    await ladder.reveal();
    await ladder.reveal();
    expect(states.at(-1)?.hints).toEqual(['Concept', 'Direction']);
    expect(fetchFinal).not.toHaveBeenCalled();
    expect(record.mock.calls).toEqual([[1], [2]]);
    await ladder.reveal();
    expect(fetchFinal).toHaveBeenCalledTimes(1);
    expect(states.at(-1)?.hints).toEqual(['Concept', 'Direction', 'Construction']);
    expect(record.mock.calls).toEqual([[1], [2], [3]]);
    await ladder.reveal();
    expect(fetchFinal).toHaveBeenCalledTimes(1);
  });

  it('allows an explicit retry after failure without counting an unseen final hint', async () => {
    const request = vi.fn<(signal: AbortSignal) => Promise<string>>().mockRejectedValueOnce(Error('offline'));
    request.mockResolvedValueOnce('Construction');
    const { ladder, states, record } = fixture(request);
    await ladder.reveal();
    await ladder.reveal();
    await ladder.reveal();
    expect(states.at(-1)).toMatchObject({ hints: ['Concept', 'Direction'], loading: false });
    expect(states.at(-1)?.error).toContain('try again');
    expect(record.mock.calls).toEqual([[1], [2]]);
    await ladder.reveal();
    expect(states.at(-1)).toMatchObject({ hints: ['Concept', 'Direction', 'Construction'], error: undefined });
    expect(record.mock.calls).toEqual([[1], [2], [3]]);
  });

  it('aborts and ignores a late response after the player changes missions', async () => {
    let resolve!: (hint: string) => void;
    const request = vi.fn<(signal: AbortSignal) => Promise<string>>().mockImplementation(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
    const { ladder, states, record } = fixture(request);
    await ladder.reveal();
    await ladder.reveal();
    const pending = ladder.reveal();
    await ladder.reveal();
    expect(request).toHaveBeenCalledTimes(1);
    ladder.dispose();
    expect(request.mock.calls[0][0].aborted).toBe(true);
    const count = states.length;
    resolve('Stale construction');
    await pending;
    expect(states).toHaveLength(count);
    expect(record.mock.calls).toEqual([[1], [2]]);
  });

  it('keeps hints usable and reports a durable storage failure', async () => {
    const { ladder, states, record } = fixture();
    record.mockRejectedValueOnce(Error('storage full'));
    await ladder.reveal();
    expect(states.at(-1)?.hints).toEqual(['Concept']);
    expect(states.at(-1)?.status).toContain('Could not save hint history');
  });
});
