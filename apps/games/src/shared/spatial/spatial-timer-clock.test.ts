import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { packTimerClock, tickTimer, unpackTimerClock, type TimerClock } from './spatial-timer-clock.ts';

const delay = { id: 'delay', durationTicks: 21 };
const relay = { id: 'relay', durationTicks: 0 };

describe('spatial timer clock', () => {
  it('matches the planar delay on the exact simulation tick', () => {
    const clock: TimerClock = new Map();
    for (let tick = 1; tick <= 21; tick++) {
      assert.equal(tickTimer(clock, delay, true), false);
      assert.equal(clock.get(delay.id), 22 - tick);
    }
    assert.equal(tickTimer(clock, delay, true), true);
    assert.equal(tickTimer(clock, delay, true), true);
    assert.equal(tickTimer(clock, delay, false), false);
    assert.equal(clock.has(delay.id), false);
  });

  it('cancels pending timers on low and passes a zero-delay relay immediately', () => {
    const clock: TimerClock = new Map();
    assert.equal(tickTimer(clock, delay, true), false);
    assert.equal(tickTimer(clock, relay, true), true);
    assert.equal(tickTimer(clock, delay, false), false);
    assert.equal(clock.get(relay.id), 0);
    assert.equal(tickTimer(clock, delay, true), false);
    assert.equal(clock.get(delay.id), 21);
    assert.equal(tickTimer(clock, relay, false), false);
  });

  it('restores copied bytes in stable ID order and continues from the same remaining tick', () => {
    const clock: TimerClock = new Map();
    const timers = [relay, delay];
    for (let tick = 0; tick < 10; tick++) tickTimer(clock, delay, true);
    tickTimer(clock, relay, true);
    const bytes = packTimerClock(timers, clock);
    assert.deepEqual([...bytes], [13, 0, 1, 0]);
    assert.deepEqual(bytes, packTimerClock(timers.toReversed(), clock));
    const resumed = unpackTimerClock(timers.toReversed(), bytes.slice());
    for (let tick = 0; tick < 12; tick++) {
      assert.equal(tickTimer(resumed, delay, true), tickTimer(clock, delay, true));
    }
    assert.equal(resumed.get(delay.id), 0);
    assert.equal(resumed.get(relay.id), 0);
    assert.deepEqual(unpackTimerClock(timers, new Uint8Array(4)), new Map());
  });

  it('rejects incompatible or corrupt snapshots instead of clamping their values', () => {
    assert.throws(() => unpackTimerClock([delay], new Uint8Array(1)), /size/);
    assert.throws(() => unpackTimerClock([delay], Uint8Array.of(23, 0)), /row/);
    assert.throws(() => unpackTimerClock([relay], Uint8Array.of(2, 0)), /row/);
    assert.throws(() => unpackTimerClock([delay, delay], new Uint8Array(4)), /definition/);
    assert.throws(() => packTimerClock([delay], new Map([[delay.id, -1]])), /clock/);
  });
});
