import { describe, expect, it } from 'vitest';
import { saveStatus } from './save-status.ts';

const ready = { ready: true, busy: false, failed: false };

describe('Durable edit save indicator', () => {
  it('distinguishes initial load, unconfirmed edits and confirmed state', () => {
    expect(saveStatus({ ...ready, ready: false }, false, 'idle')).toBe('loading');
    expect(saveStatus(ready, false, 'idle')).toBe('offline');
    expect(saveStatus({ ...ready, busy: true }, true, 'idle')).toBe('saving');
    expect(saveStatus(ready, true, 'pending')).toBe('saving');
    expect(saveStatus(ready, false, 'pending')).toBe('waiting');
    expect(saveStatus(ready, true, 'hold')).toBe('waiting');
    expect(saveStatus({ ...ready, busy: true }, true, 'saved')).toBe('saving');
    expect(saveStatus(ready, true, 'idle')).toBe('saved');
  });

  it('preserves a rejected outcome until another edit and never hides storage failure', () => {
    expect(saveStatus({ ...ready, outcome: 'conflict' }, true, 'idle')).toBe('conflict');
    expect(saveStatus({ ...ready, outcome: 'rejected' }, true, 'idle')).toBe('rejected');
    expect(saveStatus({ ...ready, failed: true }, true, 'pending')).toBe('error');
  });
});
