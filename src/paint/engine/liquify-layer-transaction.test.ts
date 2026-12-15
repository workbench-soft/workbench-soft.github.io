import { describe, expect, it } from 'vitest';
import { brush, setup } from './liquify-layer-transaction-fixture.js';

describe('Liquify guarded layer transaction', () => {
  it('publishes multiple dabs once and ignores duplicate Apply while busy', async () => {
    let resume: () => void = () => {};
    const {
      transaction: edit,
      commits,
      unchanged,
    } = setup(
      (guard) =>
        new Promise<void>((resolve) => {
          resume = () => {
            guard();
            resolve();
          };
        }),
    );
    edit.dab(brush);
    edit.dab(brush);
    const applying = edit.apply();
    expect(edit.phase).toBe('applying');
    expect(await edit.apply()).toBe(false);
    expect(edit.cancel()).toBe(false);
    expect(edit.dab(brush)).toBeNull();
    resume();
    expect(await applying).toBe(true);
    expect(edit.phase).toBe('closed');
    expect(await edit.apply()).toBe(false);
    expect(commits()).toBe(1);
    unchanged();
  });

  it('never commits an unchanged or canceled session', async () => {
    const blank = setup();
    expect(await blank.transaction.apply()).toBe(false);
    expect(blank.commits()).toBe(0);
    const cancelled = setup();
    cancelled.transaction.dab(brush);
    expect(cancelled.transaction.cancel()).toBe(true);
    expect(await cancelled.transaction.apply()).toBe(false);
    expect(cancelled.commits()).toBe(0);
    cancelled.unchanged();
  });

  it('checks stale targets before editing and before publishing a prepared result', async () => {
    const stale = setup();
    stale.invalidate();
    expect(() => stale.transaction.dab(brush)).toThrow('Target changed.');
    await expect(stale.transaction.apply()).rejects.toThrow('Target changed.');
    expect(stale.commits()).toBe(0);
    const delayed = setup(async (guard) => {
      await Promise.resolve();
      guard();
    });
    delayed.transaction.dab(brush);
    const applying = delayed.transaction.apply();
    delayed.invalidate();
    await expect(applying).rejects.toThrow('Target changed.');
    expect(delayed.transaction.phase).toBe('prepared');
    await expect(delayed.transaction.apply()).rejects.toThrow('Target changed.');
    expect(delayed.commits()).toBe(1);
    expect(delayed.transaction.cancel()).toBe(true);
  });

  it('retries an intact prepared result without accepting more strokes', async () => {
    let fail = true;
    const { transaction: edit, commits } = setup(async (guard) => {
      guard();
      if (fail) throw new Error('Busy.');
    });
    edit.dab(brush);
    await expect(edit.apply()).rejects.toThrow('Busy.');
    expect(edit.phase).toBe('prepared');
    expect(edit.dab(brush)).toBeNull();
    fail = false;
    expect(await edit.apply()).toBe(true);
    expect(commits()).toBe(2);
  });
});
