import { describe, expect, it, vi } from 'vitest';
import { createUnsavedProjectGuard } from '../../public/paint/modules/unsaved-project-guard.js';

function fixture() {
  const state = {
    revision: Symbol(),
    opacityDirty: false,
    original: false,
    ready: false,
    current: false,
    enabled: false,
  };
  const title = vi.fn();
  const watch = vi.fn();
  const unwatch = vi.fn();
  const confirm = vi.fn(() => false);
  const flush = vi.fn(async () => false);
  const settle = vi.fn();
  const api = createUnsavedProjectGuard({
    getRevision: () => state.revision,
    isOpacityDirty: () => state.opacityDirty,
    hasOriginal: () => state.original,
    isRecoveryReady: () => state.ready,
    isRecoveryCurrent: () => state.current,
    isRecoveryEnabled: () => state.enabled,
    hasPendingOpacity: () => state.opacityDirty,
    settleOpacity: settle,
    flushRecovery: flush,
    confirm,
    setTitle: title,
    setSaveTitle: vi.fn(),
    watchUnload: watch,
    unwatchUnload: unwatch,
    scheduleRecovery: vi.fn(),
  });
  return { api, state, title, watch, unwatch, confirm, flush, settle };
}

describe('Paint unsaved projects', () => {
  it('does not prompt for a pristine document and warns after an edit', async () => {
    const { api, state, title, watch, confirm } = fixture();
    api.refreshDirtyState();
    expect(await api.confirmDiscard('replace')).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    expect(watch).not.toHaveBeenCalled();
    state.revision = Symbol();
    api.refreshDirtyState();
    expect(title).toHaveBeenLastCalledWith('* Paint — Workbench Soft');
    expect(await api.confirmDiscard('replace')).toBe(false);
    expect(watch).toHaveBeenCalledWith(api.warnBeforeUnload);
    const event = { preventDefault: vi.fn(), returnValue: undefined } as unknown as BeforeUnloadEvent;
    api.warnBeforeUnload(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.returnValue).toBe('');
  });

  it('tracks saved revisions across undo, redo and divergent edits', () => {
    const { api, state, title, unwatch } = fixture();
    const original = state.revision;
    state.revision = Symbol();
    api.markSaved();
    const saved = state.revision;
    expect(title).toHaveBeenLastCalledWith('Paint — Workbench Soft');
    state.revision = original;
    expect(api.hasUnsavedChanges()).toBe(true);
    state.revision = saved;
    api.refreshDirtyState();
    expect(api.hasUnsavedChanges()).toBe(false);
    expect(unwatch).toHaveBeenCalledWith(api.warnBeforeUnload);
    state.revision = Symbol();
    expect(api.hasUnsavedChanges()).toBe(true);
  });

  it('protects an uncommitted opacity edit', () => {
    const { api, state } = fixture();
    state.opacityDirty = true;
    expect(api.hasUnsavedChanges()).toBe(true);
  });

  it('flushes recovery before replacing artwork and warns if it fails', async () => {
    const { api, state, confirm, flush, settle } = fixture();
    Object.assign(state, { original: true, ready: true, enabled: true });
    expect(await api.confirmDiscard('replace')).toBe(false);
    expect(settle).toHaveBeenCalledOnce();
    expect(confirm).toHaveBeenCalledWith('Local autosave failed. replace');
    flush.mockResolvedValueOnce(true);
    expect(await api.confirmDiscard('replace')).toBe(true);
    expect(confirm).toHaveBeenCalledOnce();
  });
});
