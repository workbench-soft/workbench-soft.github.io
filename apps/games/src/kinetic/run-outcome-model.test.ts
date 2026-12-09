import { describe, expect, it } from 'vitest';
import { runOutcomeCopy, runOutcomeModel } from './run-outcome-model.ts';
import { runOutcomeEn } from './i18n/run-outcome-west.ts';

const base = {
  connected: true,
  phase: 'timeout' as const,
  canControl: true,
  done: 1,
  total: 2,
  hasHint: true,
  retry: 'idle' as const,
};

describe('Run outcome after a timeout', () => {
  it('offers Fix, Retry and Hint with goal progress', () => {
    expect(runOutcomeModel(base)).toEqual({
      kind: 'timeout',
      done: 1,
      total: 2,
      actions: true,
      hint: true,
      viewer: false,
      status: '',
    });
  });

  it('explains viewer restrictions and blocks repeated retries', () => {
    expect(runOutcomeModel({ ...base, canControl: false })).toMatchObject({ actions: false, viewer: true });
    expect(runOutcomeModel({ ...base, retry: 'retrying' })).toMatchObject({ actions: false, status: 'retrying' });
    expect(runOutcomeModel({ ...base, hasHint: false, done: 9 })).toMatchObject({ hint: false, done: 2 });
  });

  it('explains pause and keeps retry feedback visible until it settles', () => {
    expect(runOutcomeModel({ ...base, phase: 'paused' })).toEqual({ kind: 'paused', status: '' });
    expect(runOutcomeModel({ ...base, phase: 'edit', retry: 'failed' })).toEqual({
      kind: 'status',
      status: 'retryFailed',
    });
    expect(runOutcomeModel({ ...base, phase: 'edit' })).toBeUndefined();
    expect(runOutcomeModel({ ...base, phase: 'running' })).toBeUndefined();
    expect(runOutcomeModel({ ...base, connected: false })).toBeUndefined();
  });

  it.each(['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'])('ships every string in %s', (lang) => {
    const copy = runOutcomeCopy(lang);
    expect(copy.lang).toBe(lang);
    const keys = Object.keys(runOutcomeEn) as (keyof typeof runOutcomeEn)[];
    expect(keys.every((key) => copy[key].length > 0)).toBe(true);
    const english = keys.filter((key) => copy[key] === runOutcomeEn[key]);
    expect(english).toEqual(lang === 'en' ? keys : []);
    expect(copy.progress).toContain('{done}');
    expect(copy.progress).toContain('{total}');
  });
});
