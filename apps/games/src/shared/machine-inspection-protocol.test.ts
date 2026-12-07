import { describe, expect, it } from 'vitest';
import { parseInspectionCommand } from './machine-inspection-protocol.ts';

const requestId = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
describe('additive read-only inspection protocol', () => {
  it('canonicalizes a private selection and unsubscribe, preserving exact replay guards', () => {
    const subscribe = { t: 'inspect-subscribe', v: 1, requestId, partId: 'selected' };
    expect(parseInspectionCommand({ ...subscribe, ignored: true })).toEqual(subscribe);
    expect(parseInspectionCommand({ ...subscribe, partId: null })?.t).toBe('inspect-subscribe');
    const replay = { t: 'replay-request', v: 1, requestId, expectedRev: 7, expectedControlRev: 9 };
    expect(parseInspectionCommand({ ...replay, ignored: true })).toEqual(replay);
  });
  it('rejects malformed identities, unsupported versions and unsafe or absent revision guards', () => {
    const command = { t: 'inspect-subscribe', v: 1, requestId, partId: 'selected' };
    for (const patch of [
      { v: 2 },
      { requestId: 'old' },
      { partId: '' },
      { partId: 'x'.repeat(49) },
      { partId: '../private' },
      { partId: 1 },
      { partId: undefined },
    ])
      expect(parseInspectionCommand({ ...command, ...patch })).toBeUndefined();
    for (const revision of [-1, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, undefined]) {
      for (const field of ['expectedRev', 'expectedControlRev'])
        expect(
          parseInspectionCommand({
            t: 'replay-request',
            v: 1,
            requestId,
            expectedRev: 0,
            expectedControlRev: 0,
            [field]: revision,
          }),
        ).toBeUndefined();
    }
  });
});
