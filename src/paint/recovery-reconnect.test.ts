import { describe, expect, it } from 'vitest';
import { initializeRecovery } from './engine/recovery-startup';
import { recoveryStartupFixture } from './recovery-startup-fixture';

describe('Recovery storage reconnect', () => {
  it('connects and schedules the active document without reopening a previous draft or resetting preferences', async () => {
    const { ports, state, database } = recoveryStartupFixture();
    state.hasOriginal = true;
    await initializeRecovery(ports, true);
    expect(ports.preference).not.toHaveBeenCalled();
    expect(ports.setEnabled).not.toHaveBeenCalled();
    expect(ports.setDatabase).toHaveBeenCalledWith(database);
    expect(ports.setReady).toHaveBeenCalledWith(true);
    expect(ports.refreshRecent).not.toHaveBeenCalled();
    expect(ports.previousId).not.toHaveBeenCalled();
    expect(ports.openRecent).not.toHaveBeenCalled();
    expect(ports.status).toHaveBeenCalledWith('Projects stay in this browser.');
    expect(ports.schedule).toHaveBeenCalledOnce();
  });

  it('leaves a denied connection unavailable and permits a later retry', async () => {
    const { ports, database } = recoveryStartupFixture();
    ports.openDatabase.mockRejectedValueOnce(new Error('Access denied'));
    await initializeRecovery(ports, true);
    expect(ports.setReady).not.toHaveBeenCalled();
    expect(ports.schedule).not.toHaveBeenCalled();
    expect(ports.error).toHaveBeenCalledOnce();
    await initializeRecovery(ports, true);
    expect(ports.setDatabase).toHaveBeenCalledWith(database);
    expect(ports.setReady).toHaveBeenCalledWith(true);
    expect(ports.schedule).toHaveBeenCalledOnce();
    expect(ports.openRecent).not.toHaveBeenCalled();
  });
});
