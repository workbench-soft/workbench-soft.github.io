import { describe, expect, it } from 'vitest';
import { recoveryFixture } from './recovery-fixture';

describe('Autosave operation queue', () => {
  it('reports a failed operation to its caller without blocking subsequent operations', async () => {
    const { autosave, error } = recoveryFixture();
    await expect(
      autosave.enqueue(async () => {
        throw Error('Storage unavailable');
      }),
    ).rejects.toThrow('Storage unavailable');
    expect(error).toHaveBeenCalledTimes(1);
    await expect(autosave.enqueue(async () => true)).resolves.toBe(true);
  });
});
