import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createUnsavedProjectGuard } from './engine/unsaved-project-guard';

function fixture() {
  const state = {
    revision: Symbol(),
    opacity: false,
    pending: false,
    original: false,
    ready: false,
    current: false,
    enabled: false,
  };
  const confirm = vi.fn(() => false);
  const settle = vi.fn();
  const flush = vi.fn(async () => false);
  const guard = createUnsavedProjectGuard({
    getRevision: () => state.revision,
    isOpacityDirty: () => state.opacity,
    hasOriginal: () => state.original,
    isRecoveryReady: () => state.ready,
    isRecoveryCurrent: () => state.current,
    isRecoveryEnabled: () => state.enabled,
    hasPendingOpacity: () => state.pending,
    settleOpacity: settle,
    flushRecovery: flush,
    confirm,
  });
  return { state, guard, confirm, settle, flush };
}

describe('Paint unsaved projects', () => {
  it('does not prompt for a pristine document and warns after an edit', async () => {
    const { state, guard, confirm } = fixture();
    expect(guard.needsUnloadListener()).toBe(false);
    expect(await guard.confirmDiscard('replace')).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    state.revision = Symbol();
    expect(guard.needsUnloadListener()).toBe(true);
    expect(guard.shouldWarnBeforeUnload()).toBe(true);
    expect(await guard.confirmDiscard('replace')).toBe(false);
    expect(confirm).toHaveBeenCalledWith('replace');
  });

  it('tracks saved revisions across undo, redo and divergent edits', () => {
    const { state, guard } = fixture();
    const original = state.revision;
    state.revision = Symbol();
    guard.markSaved();
    const saved = state.revision;
    expect(guard.hasUnsavedChanges()).toBe(false);
    state.revision = original;
    expect(guard.hasUnsavedChanges()).toBe(true);
    state.revision = saved;
    expect(guard.hasUnsavedChanges()).toBe(false);
    state.revision = Symbol();
    expect(guard.hasUnsavedChanges()).toBe(true);
  });

  it('keeps an edit made while a save was encoding unsaved', () => {
    const { state, guard } = fixture();
    const captured = (state.revision = Symbol());
    state.revision = Symbol();
    guard.markSaved(captured);
    expect(guard.hasUnsavedChanges()).toBe(true);
    state.revision = captured;
    expect(guard.hasUnsavedChanges()).toBe(false);
  });

  it('protects uncommitted opacity changes even with current recovery', () => {
    const { state, guard } = fixture();
    Object.assign(state, { original: true, ready: true, current: true, pending: true, opacity: true });
    expect(guard.hasUnsavedChanges()).toBe(true);
    expect(guard.shouldWarnBeforeUnload()).toBe(true);
    Object.assign(state, { pending: false, opacity: false });
    expect(guard.shouldWarnBeforeUnload()).toBe(false);
  });

  it('protects original artwork until local recovery is current', () => {
    const { state, guard } = fixture();
    state.original = true;
    expect(guard.needsUnloadListener()).toBe(true);
    expect(guard.shouldWarnBeforeUnload()).toBe(true);
    Object.assign(state, { ready: true, current: true });
    expect(guard.needsUnloadListener()).toBe(false);
    expect(guard.shouldWarnBeforeUnload()).toBe(false);
  });

  it('flushes recovery before discard and asks for confirmation on failure', async () => {
    const { state, guard, confirm, settle, flush } = fixture();
    Object.assign(state, { original: true, ready: true, enabled: true });
    expect(await guard.confirmDiscard('replace')).toBe(false);
    expect(settle).toHaveBeenCalledOnce();
    expect(confirm).toHaveBeenCalledWith('Local autosave failed. replace');
    flush.mockResolvedValueOnce(true);
    expect(await guard.confirmDiscard('replace')).toBe(true);
    expect(confirm).toHaveBeenCalledOnce();
  });
});

it('keeps the standalone browser module synchronized with the TypeScript source', () => {
  const source = readFileSync(new URL('./engine/unsaved-project-guard.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/unsaved-project-guard.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
