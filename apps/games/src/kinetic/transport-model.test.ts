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

  it('shows the authoritative simulation phase for read-only observers', () => {
    expect(transportModel(true, 'running', false)).toMatchObject({
      phase: 'running',
      label: 'RUNNING',
      play: false,
      pause: false,
      reset: false,
    });
    expect(transportModel(true, 'paused', false)).toMatchObject({ phase: 'paused', label: 'PAUSED', play: false });
  });

  it('blocks invalid designs without removing reset or pause controls', () => {
    const issue = 'Repair the rope before running.';
    expect(transportModel(true, 'edit', true, issue)).toMatchObject({
      play: false,
      reset: true,
      label: 'FIX LINKS',
      blockedReason: issue,
    });
    expect(transportModel(true, 'paused', true, issue).play).toBe(false);
    expect(transportModel(true, 'running', true, issue).pause).toBe(true);
  });

  it('disables all commands while disconnected', () => {
    expect(transportModel(false, 'running')).toMatchObject({
      phase: 'disconnected',
      label: 'OFFLINE',
      play: false,
      pause: false,
      reset: false,
    });
  });
});
