import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { IDBFactory } from 'fake-indexeddb';
import ts from 'typescript';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { saveRecoveryProject } from './engine/recovery-drafts';
import { recoveryNotice, recoveryNotices } from './engine/recovery-notices';
import type { RecoveryRecord, RecoveryStore } from './editor/recovery-types.js';
import { openRecoveryDatabase, runRecoveryTransaction } from '../../public/paint/modules/recovery-store.js';

type Draft = RecoveryRecord & { name: string; updated: number };

beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()));
afterEach(() => vi.unstubAllGlobals());

describe('Paint recovery with two tabs', () => {
  it('replaces its own version and copies the project once another tab changed it', async () => {
    const db = await openRecoveryDatabase();
    const save = async (seen: Map<string, number>, record: Draft) => {
      const saved = await runRecoveryTransaction(db, 'readwrite', (store: RecoveryStore<'readwrite'>) =>
        saveRecoveryProject<Draft>(store, record, seen, () => 'copy'),
      );
      seen.set(saved.id, saved.updated);
      return saved.id;
    };
    try {
      const first = new Map<string, number>();
      expect(await save(first, { id: 'one', name: 'Ink', updated: 1 })).toBe('one');
      const second = new Map(first);
      expect(await save(first, { id: 'one', name: 'Ink', updated: 2, project: 'first' })).toBe('one');
      expect(await save(second, { id: 'one', name: 'Ink', updated: 3, project: 'second' })).toBe('copy');
      expect(await save(second, { id: 'copy', name: 'Ink (2)', updated: 4, project: 'second' })).toBe('copy');
      expect(await save(first, { id: 'one', name: 'Ink', updated: 5, project: 'first' })).toBe('one');
      expect(await db.get('drafts', 'one')).toMatchObject({ updated: 5, project: 'first' });
      expect(await db.get('drafts', 'copy')).toMatchObject({ updated: 4, name: 'Ink (2)', project: 'second' });
      expect(await db.get('drafts', 'recent-meta:copy')).toEqual({ id: 'recent-meta:copy', name: 'Ink (2)' });
    } finally {
      db.close();
    }
  });

  it('ships every notice in nine languages', () => {
    expect(Object.keys(recoveryNotices).toSorted()).toEqual(
      ['de', 'en', 'es', 'fr', 'ja', 'ko', 'nb', 'ru', 'zh'].toSorted(),
    );
    const kinds = Object.keys(recoveryNotices.en) as (keyof (typeof recoveryNotices)['en'])[];
    for (const kind of kinds) {
      const texts = Object.values(recoveryNotices).map((copy) => copy[kind]);
      expect(new Set(texts).size).toBe(9);
      expect(recoveryNotice(kind, 'no-NO')).toBe(recoveryNotices.nb[kind]);
      expect(recoveryNotice(kind, 'pt-BR')).toBe(recoveryNotices.en[kind]);
    }
  });

  it('keeps the standalone notices synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/recovery-notices.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/recovery-notices.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
