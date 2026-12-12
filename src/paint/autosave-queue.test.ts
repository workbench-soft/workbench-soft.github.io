import { describe, expect, it } from 'vitest';
import { recoveryFixture } from './recovery-fixture';

describe('Autosave operation queue', () => {
  it('reports a failed Recent operation to its caller without blocking or misreporting autosave', async () => {
    const { autosave, error, put } = recoveryFixture();
    const failed = autosave.enqueue(async () => {
      throw Error('Recent storage unavailable');
    });
    const saving = autosave.flush();
    await expect(failed).rejects.toThrow('Recent storage unavailable');
    await expect(saving).resolves.toBe(true);
    expect(error).not.toHaveBeenCalled();
    expect(put).toHaveBeenCalledOnce();
    expect(autosave.current()).toBe(true);
  });

  it.each(['pause', 'replace'] as const)('ignores stale write feedback after %s', async (action) => {
    const { autosave, context, error, put, switchDocument } = recoveryFixture();
    let start!: () => void;
    let rejectWrite!: (error: Error) => void;
    const started = new Promise<void>((resolve) => {
      start = resolve;
    });
    put.mockImplementationOnce(() => {
      start();
      return new Promise<never>((_resolve, reject) => {
        rejectWrite = reject;
      });
    });
    const saving = autosave.flush();
    await started;
    if (action === 'pause') {
      context.enabled = false;
      autosave.cancel();
    } else switchDocument();
    rejectWrite(new Error('Obsolete write failed'));
    await expect(saving).resolves.toBe(false);
    expect(error).not.toHaveBeenCalled();
    expect(autosave.current()).toBe(false);
    if (action === 'pause') {
      context.enabled = true;
      await expect(autosave.flush()).resolves.toBe(true);
      expect(put).toHaveBeenCalledTimes(2);
      expect(autosave.current()).toBe(true);
    }
  });

  it('reports an actual autosave failure and permits a successful retry', async () => {
    const { autosave, error, put } = recoveryFixture();
    put.mockRejectedValueOnce(new Error('Storage write failed'));
    await expect(autosave.flush()).resolves.toBe(false);
    expect(error).toHaveBeenCalledOnce();
    expect(autosave.current()).toBe(false);
    await expect(autosave.flush()).resolves.toBe(true);
    expect(error).toHaveBeenCalledOnce();
    expect(autosave.current()).toBe(true);
  });
});
