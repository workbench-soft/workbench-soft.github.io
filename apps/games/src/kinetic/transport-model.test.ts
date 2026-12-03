import { describe, expect, it } from 'vitest';
import { transportModel } from './transport-model.ts';

describe('Simulation transport', () => {
  it('distinguishes editing, running, paused, victory and timeout', () => {
    expect(transportModel(true, 'edit')).toMatchObject({ play: true, pause: false, playLabel: 'Run machine' });
    expect(transportModel(true, 'running')).toMatchObject({ play: false, pause: true, reset: true });
    expect(transportModel(true, 'paused')).toMatchObject({ play: true, pause: false, playLabel: 'Resume' });
    expect(transportModel(true, 'victory')).toMatchObject({ play: true, playLabel: 'Run again' });
    expect(transportModel(true, 'timeout')).toMatchObject({ play: false, pause: false, reset: true });
  });

  it('disables all commands while disconnected', () => {
    expect(transportModel(false, 'running')).toMatchObject({
      phase: 'disconnected',
      play: false,
      pause: false,
      reset: false,
    });
  });
});
