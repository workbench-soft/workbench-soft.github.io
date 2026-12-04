import { describe, expect, it, vi } from 'vitest';
import { changeRecoveryPreference } from './engine/recovery-preference';

function fixture() {
  return {
    update: vi.fn(),
    persist: vi.fn(),
    current: vi.fn(() => false),
    projectName: () => 'Artwork',
    status: vi.fn(),
    schedule: vi.fn(),
    cancel: vi.fn(),
  };
}

describe('Paint autosave preference policy', () => {
  it('pauses pending saves without removing existing recent projects', () => {
    const ports = fixture();
    changeRecoveryPreference(false, ports);
    expect(ports.update).toHaveBeenCalledWith(false);
    expect(ports.persist).toHaveBeenCalledWith('off');
    expect(ports.cancel).toHaveBeenCalledOnce();
    expect(ports.schedule).not.toHaveBeenCalled();
    expect(ports.status).toHaveBeenCalledWith('Autosave paused. Existing recent projects are retained.');
  });

  it('schedules an unsaved revision even when preference persistence is blocked', () => {
    const ports = fixture();
    ports.persist.mockImplementation(() => {
      throw new Error('Blocked');
    });
    changeRecoveryPreference(true, ports);
    expect(ports.update).toHaveBeenCalledWith(true);
    expect(ports.schedule).toHaveBeenCalledOnce();
    expect(ports.cancel).not.toHaveBeenCalled();
  });

  it('reports an existing checkpoint without scheduling another write', () => {
    const ports = fixture();
    ports.current.mockReturnValue(true);
    changeRecoveryPreference(true, ports);
    expect(ports.persist).toHaveBeenCalledWith('on');
    expect(ports.status).toHaveBeenCalledWith('Saved locally: Artwork. Original and undo/redo retained.');
    expect(ports.schedule).not.toHaveBeenCalled();
  });
});
