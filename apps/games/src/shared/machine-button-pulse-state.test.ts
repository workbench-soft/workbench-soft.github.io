import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import type { Body } from './machine.ts';
import {
  pressPulseButton,
  remainingPulseTicks,
  restorePulseButton,
  samplePulseButton,
} from './machine-button-pulse.ts';

describe('Pulse countdown state', () => {
  it('restores an independent countdown and clears a future press when rewound', () => {
    const live: Body[] = [];
    const copy: Body[] = [];
    pressPulseButton(live, 'button');
    assert.equal(remainingPulseTicks(live, 'button'), 6);
    for (let i = 0; i < 3; i++) assert.equal(samplePulseButton(live, 'button'), true);
    restorePulseButton(copy, 'button', remainingPulseTicks(live, 'button'));
    pressPulseButton(live, 'button');
    for (let i = 0; i < 3; i++) assert.equal(samplePulseButton(copy, 'button'), true);
    assert.equal(samplePulseButton(copy, 'button'), false);
    assert.equal(remainingPulseTicks(live, 'button'), 6);
    restorePulseButton(live, 'button', 0);
    assert.equal(samplePulseButton(live, 'button'), false);
  });
  it('rejects invalid countdowns without changing a pending press', () => {
    const live: Body[] = [];
    pressPulseButton(live, 'button');
    for (const invalid of [-1, 7, 1.5, NaN]) {
      assert.throws(() => restorePulseButton(live, 'button', invalid), /Invalid pulse button countdown/);
      assert.equal(remainingPulseTicks(live, 'button'), 6);
    }
  });
});
