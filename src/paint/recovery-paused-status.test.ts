import { describe, expect, it } from 'vitest';
import { initializeRecovery } from './engine/recovery-startup';
import { openLayeredProject } from './engine/project-opening';
import { projectOpeningFixture } from './project-opening-fixture';
import { recoveryStartupFixture } from './recovery-startup-fixture';

const paused = 'Autosave paused. Existing recent projects are retained.';

describe('Paused local recovery status', () => {
  it('does not replace the pause notice with the empty or populated Recent hint', async () => {
    for (const count of [0, 2]) {
      const { ports } = recoveryStartupFixture();
      ports.preference.mockReturnValue('off');
      ports.previousId.mockReturnValue(null);
      ports.refreshRecent.mockResolvedValue(count);
      await initializeRecovery(ports);
      expect(ports.openRecent).not.toHaveBeenCalled();
      expect(ports.status).toHaveBeenCalledExactlyOnceWith(paused);
      expect(ports.schedule).toHaveBeenCalledOnce();
    }
  });

  it('respects a preference changed during database startup', async () => {
    const { ports, state } = recoveryStartupFixture();
    ports.openDatabase.mockImplementationOnce(async () => {
      state.enabled = false;
      return {};
    });
    ports.previousId.mockReturnValue(null);
    await initializeRecovery(ports);
    expect(ports.status).toHaveBeenCalledExactlyOnceWith(paused);
  });

  it.each(['file', 'legacy', 'checkpoint'] as const)('keeps autosave paused when opening a %s', async (kind) => {
    const { ports, loaded } = projectOpeningFixture();
    ports.recoveryEnabled.mockReturnValue(false);
    if (kind !== 'file') loaded.record = kind === 'legacy' ? {} : { baseline: {} };
    const file = kind === 'file' ? { name: 'Artwork' } : null;
    const id = kind === 'file' ? null : 'draft';
    expect(await openLayeredProject(file, id, ports)).toBe(true);
    expect(ports.status).toHaveBeenCalledExactlyOnceWith(paused);
    expect(ports.checkpoint).toHaveBeenCalledTimes(kind === 'checkpoint' ? 1 : 0);
    expect(ports.markSaved).toHaveBeenCalledOnce();
  });

  it('reports a real refresh error without treating project adoption as a failure', async () => {
    const { ports, loaded } = projectOpeningFixture();
    ports.recoveryEnabled.mockReturnValue(false);
    loaded.record = { baseline: {} };
    ports.refreshRecent.mockRejectedValueOnce(new Error('Refresh unavailable'));
    expect(await openLayeredProject(null, 'draft', ports)).toBe(true);
    expect(ports.status).toHaveBeenNthCalledWith(1, paused);
    expect(ports.status).toHaveBeenLastCalledWith('Project opened, but Recent could not refresh. Open Recent to retry.');
    expect(ports.checkpoint).toHaveBeenCalledOnce();
  });
});
