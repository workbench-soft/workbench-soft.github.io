import { describe, expect, it } from 'vitest';
import { compareAttempts, recordAttempt, roundOver, standings } from './machine-mode-competition.ts';
import { evaluateWorld } from './machine-mode-evaluate.ts';
import { campaignLevel, FIRST_CAMPAIGN } from './machine-campaign.ts';
import { levelBlueprint } from './machine-levels.ts';
import { applyEdit } from './machine-commands.ts';
import type { Attempt, Competitor } from './machine-mode-types.ts';

const ids = Array.from({ length: 4 }, () => crypto.randomUUID()).toSorted();
const win = (parts: number, ticks: number): Attempt => ({ runId: 'r', rev: 1, won: true, parts, ticks });
const lose: Attempt = { runId: 'r', rev: 1, won: false, parts: 1, ticks: 7200 };
const competitor = (participantId: string, best?: Attempt, attempts = 1): Competitor => ({
  participantId,
  status: 'finished',
  worldRev: 2,
  attempts,
  best,
});

function solved() {
  const design = levelBlueprint(FIRST_CAMPAIGN);
  for (const part of campaignLevel(FIRST_CAMPAIGN).solution)
    if (!applyEdit(design, FIRST_CAMPAIGN, { t: 'put', part })) throw new Error('Invalid reference solution');
  return design;
}

describe('N08 competition scoring', () => {
  it('orders a valid victory, then fewer parts, then fewer ticks', () => {
    expect(compareAttempts(win(3, 100), lose)).toBeLessThan(0);
    expect(compareAttempts(win(2, 900), win(3, 100))).toBeLessThan(0);
    expect(compareAttempts(win(2, 90), win(2, 100))).toBeLessThan(0);
    expect(compareAttempts(lose, undefined)).toBe(0);
  });
  it('shares places for equal results and ignores attempt counts', () => {
    const table = standings([
      competitor(ids[0], win(2, 100), 9),
      competitor(ids[1], win(2, 100), 1),
      competitor(ids[2], lose),
      competitor(ids[3], win(1, 500)),
    ]);
    expect(table.map((row) => [row.participantId, row.place])).toEqual([
      [ids[3], 1],
      [ids[0], 2],
      [ids[1], 2],
      [ids[2], 4],
    ]);
    expect(table[3].won).toBe(false);
    expect('parts' in table[3]).toBe(false);
  });
  it('keeps the best attempt and counts every attempt', () => {
    let entry = competitor(ids[0]);
    entry = recordAttempt({ ...entry, attempts: 0 }, win(4, 300));
    entry = recordAttempt(entry, lose);
    expect(entry).toMatchObject({ attempts: 2, best: win(4, 300), last: lose });
  });
  it('ends when everyone finished or the agreed limit passed, after pending evaluations', () => {
    const base = { startRev: 1, startHash: 'h', pending: [], competitors: [competitor(ids[0])] };
    expect(roundOver(base, 0)).toBe(true);
    expect(roundOver({ ...base, pending: [{ participantId: ids[0], rev: 2, runId: 'x' }] }, 0)).toBe(false);
    const building = { ...base, competitors: [{ ...competitor(ids[0]), status: 'building' as const }], deadline: 10 };
    expect(roundOver(building, 9)).toBe(false);
    expect(roundOver(building, 10)).toBe(true);
  });
});

describe('N08 server evaluation', () => {
  it('gives the same result for the same blueprint and rejects an unsolved world', () => {
    const design = solved();
    const first = evaluateWorld(design, FIRST_CAMPAIGN);
    expect(first.won).toBe(true);
    expect(evaluateWorld(design, FIRST_CAMPAIGN)).toEqual(first);
    expect(evaluateWorld(levelBlueprint(FIRST_CAMPAIGN), FIRST_CAMPAIGN, 600).won).toBe(false);
  });
});
