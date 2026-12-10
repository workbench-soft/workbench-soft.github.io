import { describe, expect, it } from 'vitest';
import { stampFrameRound } from './machine-frame-round.ts';
import type { RoomRound } from '../src/shared/machine-room-round.ts';

const round = { roundId: '44444444-4444-4444-8444-444444444444' } as RoomRound;

describe('Kinetic frame round stamp', () => {
  it('stamps frames with the round record and leaves other messages alone', () => {
    expect(stampFrameRound({ t: 'frame', frame: 3 }, round)).toEqual({ t: 'frame', frame: 3, roundId: round.roundId });
    const notice = { t: 'notice', message: 'x' };
    expect(stampFrameRound(notice, round)).toBe(notice);
    const frame = { t: 'frame', frame: 4 };
    expect(stampFrameRound(frame, undefined)).toBe(frame);
  });
});
