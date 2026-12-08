import { describe, expect, it } from 'vitest';
import {
  admitCommunityReport,
  REPORT_WINDOW_MS,
  REPORT_PROFILE_LIMIT,
  REPORT_GLOBAL_LIMIT,
} from './machine-community-report-admission.ts';

const actor = 'a'.repeat(64);
const other = 'b'.repeat(64);
const now = 1000;

describe('Community report admission ledger', () => {
  it('uses a rolling per-profile window and fails closed on a backwards clock', () => {
    const first = admitCommunityReport(undefined, actor, now)!;
    const active = Array.from({ length: REPORT_PROFILE_LIMIT - 1 }).reduce<NonNullable<typeof first>>(
      (entries) => admitCommunityReport(entries, actor, now + 1)!,
      first,
    );
    expect(admitCommunityReport(active, actor, now + 2)).toBeUndefined();
    expect(admitCommunityReport(active, other, now)).toBeUndefined();
    expect(admitCommunityReport(active, other, now + 2)).toHaveLength(REPORT_PROFILE_LIMIT + 1);
    const reopened = admitCommunityReport(active, actor, now + REPORT_WINDOW_MS);
    expect(reopened).toHaveLength(REPORT_PROFILE_LIMIT);
    expect(reopened?.[0].at).toBe(now + 1);
    expect(admitCommunityReport(active, actor, now + REPORT_WINDOW_MS + 1)).toEqual([
      { actor, at: now + REPORT_WINDOW_MS + 1 },
    ]);
  });

  it('bounds global burst size and rejects corrupt persisted state', () => {
    const entries = Array.from({ length: REPORT_GLOBAL_LIMIT }, (_, i) => ({
      actor: i.toString(16).padStart(64, '0'),
      at: now,
    }));
    expect(admitCommunityReport(entries, actor, now)).toBeUndefined();
    expect(admitCommunityReport(entries, actor, now + REPORT_WINDOW_MS)).toEqual([
      { actor, at: now + REPORT_WINDOW_MS },
    ]);
    for (const malformed of [
      null,
      [...entries, entries[0]],
      [{ actor, at: -1 }],
      [{ actor, at: 1, profileId: 'secret' }],
      [
        { actor, at: 2 },
        { actor, at: 1 },
      ],
    ])
      expect(() => admitCommunityReport(malformed, actor, now)).toThrow('Invalid community report admission record');
  });
});
