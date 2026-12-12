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
