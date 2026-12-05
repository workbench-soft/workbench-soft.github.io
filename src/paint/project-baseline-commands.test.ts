import { describe, expect, it, vi } from 'vitest';
import { revertToOriginal, startRecentProject } from './engine/project-commands';

describe('Paint original project commands', () => {
  it('starts recovery from the exact document snapshot without cloning its raster references', () => {
    const snapshot = { layers: [{ canvas: {} }], revision: Symbol() };
    const ports = {
      setName: vi.fn(),
      snapshot: () => snapshot,
      setOriginal: vi.fn(),
      resetAutosave: vi.fn(),
      enableReset: vi.fn(),
      refreshDirtyState: vi.fn(),
    };
    startRecentProject('', ports);
    expect(ports.setName).toHaveBeenCalledWith('Untitled');
    expect(ports.setOriginal.mock.calls[0]?.[0]).toBe(snapshot);
    expect(ports.resetAutosave).toHaveBeenCalledOnce();
    expect(ports.enableReset).toHaveBeenCalledOnce();
    expect(ports.refreshDirtyState).toHaveBeenCalledOnce();
  });

  function fixture() {
    const original = { revision: Symbol() },
      edited = { revision: Symbol() };
    const calls: string[] = [];
    const effect = (name: string) =>
      vi.fn((..._args: unknown[]) => {
        calls.push(name);
      });
    const ports = {
      original: vi.fn((): typeof original | null => original),
      busy: vi.fn(() => false),
      settleOpacity: effect('settle'),
      confirm: vi.fn(() => true),
      snapshot: () => edited,
      restore: effect('restore'),
      clearMask: effect('clear'),
      remember: effect('remember'),
      dismissRecent: effect('dismiss'),
      say: effect('say'),
      flushRecovery: vi.fn(async () => {
        calls.push('flush');
      }),
    };
    return { original, edited, calls, ports };
  }

  it('restores the original and remembers the pre-reset state as one undoable action', () => {
    const { ports, original, edited, calls } = fixture();
    revertToOriginal(ports);
    expect(ports.restore.mock.calls[0]?.[0]).toBe(original);
    expect(ports.remember.mock.calls[0]?.[0]).toBe(edited);
    expect(calls).toEqual(['settle', 'restore', 'clear', 'remember', 'dismiss', 'say', 'flush']);
  });

  it('does not reset a busy, pristine or declined document', () => {
    for (const condition of ['busy', 'pristine', 'declined']) {
      const { ports } = fixture();
      if (condition === 'busy') ports.busy.mockReturnValue(true);
      if (condition === 'pristine') ports.original.mockReturnValue(null);
      if (condition === 'declined') ports.confirm.mockReturnValue(false);
      revertToOriginal(ports);
      expect(ports.restore).not.toHaveBeenCalled();
      expect(ports.remember).not.toHaveBeenCalled();
      expect(ports.flushRecovery).not.toHaveBeenCalled();
    }
  });
});
