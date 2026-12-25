import { describe, expect, it } from 'vitest';
import { readRefusal, refusalNotice } from './edit-refusal.ts';
import { modeCopy } from './mode-copy.ts';
import { outboxNoticeCopy } from './outbox-notice-copy.ts';
import { parseEditResult } from './revision-sync.ts';

const commandId = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const reject = (code?: string) => parseEditResult({ t: 'edit-reject', commandId, rev: 4, reason: 'invalid', code })!;
const general = outboxNoticeCopy().rejected;

describe('refused edit reason', () => {
  it.each(['not-your-turn', 'role-electrician', 'history-blocked'] as const)('keeps %s on screen', (code) => {
    const s = { level: -1 };
    expect(readRefusal(s, reject(code))).toBe(modeCopy()[code]);
    expect(refusalNotice(s, general)).toBe(modeCopy()[code]);
  });

  it('returns to the general words for an edit without a known reason', () => {
    const s = { level: -1 };
    readRefusal(s, reject('not-your-turn'));
    readRefusal(s, reject('unknown'));
    expect(refusalNotice(s, general)).toBe(general);
    expect(refusalNotice(s, 'Other')).toBe('Other');
  });
});
