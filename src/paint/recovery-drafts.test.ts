import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { deleteRecoveryProject, readRecoveryDrafts, writeRecoveryProject } from './engine/recovery-drafts';

describe('Paint recovery draft storage', () => {
  it('writes the existing project record and its lightweight companion metadata', async () => {
    const project = { id: 'one', name: 'Drawing', updated: 5, history: ['png'] };
    const store = { put: vi.fn(async () => {}), delete: vi.fn(async () => {}) };
    await writeRecoveryProject(store, project);
    expect(store.put.mock.calls).toEqual([[project], [{ id: 'recent-meta:one', name: 'Drawing' }]]);
    await deleteRecoveryProject(store, 'one');
    expect(store.delete.mock.calls).toEqual([['one'], ['recent-meta:one']]);
  });

  it('lists recent keys in order, excludes the active draft and supports legacy records', async () => {
    const legacy = { primaryKey: 'legacy', key: 1, continue: async () => null };
    const current = { primaryKey: 'current', key: 2, continue: async () => legacy };
    const named = { primaryKey: 'named', key: 3, continue: async () => current };
    const openKeyCursor = vi.fn(async () => named);
    const store = {
      index: vi.fn(() => ({ openKeyCursor })),
      get: vi.fn(async (key: string) => (key === 'recent-meta:named' ? { id: key, name: 'Drawing' } : undefined)),
    };
    expect(await readRecoveryDrafts(store, 'current')).toEqual([
      { id: 'named', updated: 3, name: 'Drawing' },
      { id: 'legacy', updated: 1 },
    ]);
    expect(openKeyCursor).toHaveBeenCalledWith(null, 'prev');
    expect(store.get.mock.calls).toEqual([['recent-meta:named'], ['recent-meta:legacy']]);
  });

  it('preserves write errors for transaction rollback', async () => {
    const store = {
      put: vi.fn(async () => {
        throw new Error('Storage full');
      }),
      delete: vi.fn(async () => {}),
    };
    await expect(writeRecoveryProject(store, { id: 'one', name: 'Drawing' })).rejects.toThrow('Storage full');
  });

  it.each(['write', 'delete'] as const)(
    'awaits the first %s request before a synchronous companion error',
    async (mode) => {
      let complete!: () => void;
      const pending = new Promise<void>((resolve) => {
        complete = resolve;
      });
      const request = vi
        .fn<(value: unknown) => Promise<unknown>>()
        .mockReturnValueOnce(pending)
        .mockImplementationOnce(() => {
          throw new Error('Companion request failed');
        });
      const store = { put: request, delete: request };
      const operation =
        mode === 'write'
          ? writeRecoveryProject(store, { id: 'one', name: 'Drawing' })
          : deleteRecoveryProject(store, 'one');
      const rejected = expect(operation).rejects.toThrow('Companion request failed');
      expect(request).toHaveBeenCalledTimes(1);
      complete();
      await rejected;
      expect(request).toHaveBeenCalledTimes(2);
    },
  );

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/recovery-drafts.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/recovery-drafts.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
