import { describe, expect, it } from 'vitest';
import { acceptRevision, parseEditResult, supportsVersionedEdits } from './revision-sync.ts';

const revision = { rev: 7, editProtocol: 1 };
const commandId = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';

describe('Authoritative revision handshake', () => {
  it('accepts new and equal revisions, including phase changes without an edit', () => {
    expect(acceptRevision(undefined, revision)).toEqual({ kind: 'accept', revision });
    expect(acceptRevision(revision, revision)).toEqual({ kind: 'accept', revision });
    const next = { rev: 8, editProtocol: 1 };
    expect(acceptRevision(revision, next)).toEqual({ kind: 'accept', revision: next });
  });

  it('rejects stale, malformed and downgraded snapshots', () => {
    expect(acceptRevision(revision, { ...revision, rev: 6 })).toEqual({ kind: 'ignore', reason: 'stale' });
    expect(acceptRevision(revision, {})).toEqual({ kind: 'ignore', reason: 'downgrade' });
    for (const rev of [-1, 1.5, NaN, Infinity, '7', undefined]) {
      expect(acceptRevision(revision, { rev, editProtocol: 1 })).toEqual({ kind: 'ignore', reason: 'invalid' });
    }
    expect(acceptRevision(undefined, {})).toEqual({ kind: 'accept' });
    expect(acceptRevision(undefined, { rev: 7 })).toEqual({ kind: 'ignore', reason: 'invalid' });
  });

  it('negotiates only the known edit protocol', () => {
    expect(supportsVersionedEdits(revision)).toBe(true);
    expect(supportsVersionedEdits({ ...revision, editProtocol: 2 })).toBe(false);
    expect(supportsVersionedEdits()).toBe(false);
  });

  it('validates receipt identity, revision and rejection reason', () => {
    const ack = { t: 'edit-ack', commandId, rev: 8 };
    const reject = { t: 'edit-reject', commandId, rev: 7, reason: 'conflict' };
    expect(parseEditResult(ack)).toEqual(ack);
    expect(parseEditResult(reject)).toEqual(reject);
    expect(parseEditResult({ ...ack, commandId: 'invalid' })).toBeUndefined();
    expect(parseEditResult({ ...ack, rev: -1 })).toBeUndefined();
    expect(parseEditResult({ ...reject, reason: 'unknown' })).toBeUndefined();
    expect(parseEditResult(null)).toBeUndefined();
  });
});
