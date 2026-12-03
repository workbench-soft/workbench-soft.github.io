import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const engine = readFileSync(new URL('../../public/paint/editor-engine.js', import.meta.url), 'utf8');
const helpers = engine.slice(
  engine.indexOf('function hasUnsavedChanges('),
  engine.indexOf('function bindActive('),
);

function fixture() {
  const doc = { title: '' };
  const button = { title: '' };
  const window = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
  const confirm = vi.fn(() => false);
  const api = runInNewContext(
    `let revision = Symbol(), savedRevision = revision, opacityEdit = null, activeId = 1;
     let layers = [{ id: 1, opacity: 1 }];
     const originalState = null, recoveryReady = false, image = { width: 3, height: 2 };
     const recoveryIsCurrent = () => false;
     const activeLayer = () => layers[0];
     const settleOpacity = () => {};
     const scheduleRecovery = () => {};
     ${helpers}
     ({
       hasUnsavedChanges, refreshDirtyState, markSaved, confirmDiscard, documentState, warnBeforeUnload,
       edit: () => { revision = Symbol(); refreshDirtyState(); },
       restore: (state) => { revision = state.revision; refreshDirtyState(); },
       opacity: (opacity) => { opacityEdit = documentState(); layers = [{ id: 1, opacity }]; refreshDirtyState(); },
     });`,
    {
      document: doc,
      $: () => button,
      window,
      confirm,
      setPropertyButton: (_id: string, patch: Partial<typeof button>) => Object.assign(button, patch),
    },
  );
  return { api, doc, window, confirm };
}

describe('Paint unsaved projects', () => {
  it('does not prompt for a pristine document and warns after an edit', async () => {
    const { api, doc, window, confirm } = fixture();
    api.refreshDirtyState();
    expect(await api.confirmDiscard('replace')).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    expect(window.addEventListener).not.toHaveBeenCalled();
    api.edit();
    expect(doc.title).toBe('* Paint — Workbench Soft');
    expect(await api.confirmDiscard('replace')).toBe(false);
    expect(window.addEventListener).toHaveBeenCalledWith('beforeunload', api.warnBeforeUnload);
    const event = { preventDefault: vi.fn(), returnValue: undefined };
    api.warnBeforeUnload(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.returnValue).toBe('');
  });

  it('tracks the saved revision across undo, redo and divergent edits', () => {
    const { api, doc, window } = fixture();
    const original = api.documentState();
    api.edit();
    api.markSaved();
    const saved = api.documentState();
    expect(doc.title).toBe('Paint — Workbench Soft');
    api.restore(original);
    expect(api.hasUnsavedChanges()).toBe(true);
    api.restore(saved);
    expect(api.hasUnsavedChanges()).toBe(false);
    expect(window.removeEventListener).toHaveBeenCalledWith('beforeunload', api.warnBeforeUnload);
    api.restore(original);
    api.edit();
    expect(api.hasUnsavedChanges()).toBe(true);
  });

  it('also protects an opacity change that has not been committed to undo history', () => {
    const { api } = fixture();
    api.opacity(0.5);
    expect(api.hasUnsavedChanges()).toBe(true);
  });
});
