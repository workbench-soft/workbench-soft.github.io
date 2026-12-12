import { describe, expect, it } from 'vitest';
import { initializeRecovery } from './engine/recovery-startup';
import { recoveryStartupFixture } from './recovery-startup-fixture';

describe('Paint recovery initialization', () => {
  it('restores an available previous draft and retains the opened database identity', async () => {
    const { ports, database } = recoveryStartupFixture();
    ports.preference.mockReturnValue('off');
    await initializeRecovery(ports);
    expect(ports.setEnabled).toHaveBeenCalledWith(false);
    expect(ports.setDatabase.mock.calls[0]?.[0]).toBe(database);
    expect(ports.setReady).toHaveBeenCalledWith(true);
    expect(ports.openRecent).toHaveBeenCalledWith('previous');
    expect(ports.status).toHaveBeenCalledWith('Autosave paused. Existing recent projects are retained.');
    expect(ports.schedule).toHaveBeenCalledOnce();
  });

  it('continues with IndexedDB when both browser preference stores are blocked', async () => {
    const { ports } = recoveryStartupFixture();
    ports.preference.mockImplementation(() => {
      throw new Error('Blocked');
    });
    ports.previousId.mockImplementation(() => {
      throw new Error('Blocked');
    });
    await initializeRecovery(ports);
    expect(ports.setEnabled).not.toHaveBeenCalled();
    expect(ports.setReady).toHaveBeenCalledWith(true);
    expect(ports.openRecent).not.toHaveBeenCalled();
    expect(ports.status).toHaveBeenCalledWith('Select a recent file to continue editing.');
    expect(ports.schedule).toHaveBeenCalledOnce();
    expect(ports.error).not.toHaveBeenCalled();
  });

  it('rechecks project and busy state after asynchronous recent-file loading', async () => {
    for (const field of ['hasOriginal', 'busy'] as const) {
      const { ports, state } = recoveryStartupFixture();
      ports.refreshRecent.mockImplementation(async () => {
        state[field] = true;
        return 2;
      });
      await initializeRecovery(ports);
      expect(ports.openRecent).not.toHaveBeenCalled();
    }
  });

  it('does not restore an old session after a new blank document replaces the startup document', async () => {
    const { ports, state } = recoveryStartupFixture();
    ports.refreshRecent.mockImplementationOnce(async () => {
      state.generation = Symbol();
      return 2;
    });
    await initializeRecovery(ports);
    expect(ports.openRecent).not.toHaveBeenCalled();
    expect(ports.schedule).toHaveBeenCalledOnce();
  });

  it('does not restore a missing draft and shows the empty storage message', async () => {
    const { ports } = recoveryStartupFixture();
    ports.hasRecent.mockReturnValue(false);
    ports.refreshRecent.mockResolvedValue(0);
    await initializeRecovery(ports);
    expect(ports.openRecent).not.toHaveBeenCalled();
    expect(ports.status).toHaveBeenCalledWith('Projects stay in this browser.');
  });

  it('marks a connection unavailable after termination without discarding the project', async () => {
    const { ports, state, unavailable } = recoveryStartupFixture();
    await initializeRecovery(ports);
    unavailable();
    expect(ports.setReady).toHaveBeenLastCalledWith(false);
    expect(ports.error).toHaveBeenCalledOnce();
    expect(state.hasOriginal).toBe(true);
  });

  it('reports a database open failure without scheduling startup recovery', async () => {
    const { ports } = recoveryStartupFixture();
    ports.openDatabase.mockRejectedValueOnce(new Error('Storage failed'));
    await initializeRecovery(ports);
    expect(ports.error).toHaveBeenCalledOnce();
    expect(ports.setReady).not.toHaveBeenCalled();
    expect(ports.schedule).not.toHaveBeenCalled();
  });

  it.each(['refreshRecent', 'openRecent'] as const)('schedules recovery after %s fails', async (method) => {
    const { ports, state } = recoveryStartupFixture();
    ports[method].mockImplementationOnce(async () => {
      state.hasOriginal = true;
      throw new Error('Storage failed');
    });
    await initializeRecovery(ports);
    expect(ports.setReady).toHaveBeenCalledWith(true);
    expect(ports.error).toHaveBeenCalledOnce();
    expect(ports.schedule).toHaveBeenCalledOnce();
  });
});
