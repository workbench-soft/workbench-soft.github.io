import { describe, expect, it } from 'vitest';
import { traceMutationPackets } from './kinetic-trace-outbound.ts';

describe('trace replay outbound isolation', () => {
  it('allows read-only requests and negotiated transport credits', () => {
    expect(
      traceMutationPackets([
        { t: 'cursor' },
        { t: 'presence', v: 1, selected: ['ball'] },
        { t: 'inspect-subscribe', partId: 'ball' },
        { t: 'replay-request', requestId: 'capture' },
        { t: 'frame-ack', count: 4 },
        { t: 'frame-ack', count: 8 },
        { t: 'ping', v: 1 },
      ]),
    ).toEqual([]);
  });

  it('retains mutations, unknown commands and malformed transport packets', () => {
    const violations = [
      { t: 'run-command' },
      { t: 'play' },
      { t: 'place' },
      { t: 'new-command' },
      { t: 'presence', v: 1, selected: [123] },
      { t: 'frame-ack', count: 0 },
      { t: 'frame-ack', count: 3 },
      { t: 'frame-ack', count: '4' },
      { t: 'frame-ack', count: 4, partId: 'ball' },
      { t: 'ping' },
      { t: 'ping', v: 2 },
      { t: 'ping', v: 1, partId: 'ball' },
    ];
    expect(traceMutationPackets([{ t: 'frame-ack', count: 4 }, ...violations])).toEqual(violations);
  });
});
