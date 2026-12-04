import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createOpacityTransaction } from './engine/opacity-transaction';

describe('Paint opacity transaction', () => {
  const snapshot = {
    layers: [
      { id: 1, opacity: 1 },
      { id: 2, opacity: 0.5 },
    ],
    revision: Symbol(),
  };

  it('captures the original state once across repeated slider changes', () => {
    const capture = vi.fn(() => snapshot);
    const transaction = createOpacityTransaction(capture);
    expect(transaction.pending).toBeNull();
    transaction.begin();
    transaction.begin();
    expect(capture).toHaveBeenCalledOnce();
    expect(transaction.pending).toBe(snapshot);
    expect(transaction.isDirty({ id: 1, opacity: 0.25 })).toBe(true);
    expect(transaction.settle({ id: 1, opacity: 0.25 })).toEqual({ before: snapshot, changed: true });
    expect(transaction.pending).toBeNull();
    expect(transaction.settle({ id: 1, opacity: 0.25 })).toBeNull();
  });

  it('does not create a history entry when the original opacity is restored', () => {
    const transaction = createOpacityTransaction(() => snapshot);
    transaction.begin();
    expect(transaction.isDirty({ id: 1, opacity: 0 })).toBe(true);
    expect(transaction.isDirty({ id: 1, opacity: 1 })).toBe(false);
    expect(transaction.settle({ id: 1, opacity: 1 })).toEqual({ before: snapshot, changed: false });
  });

  it('clears pending state on document reset without capturing new history', () => {
    const transaction = createOpacityTransaction(() => snapshot);
    transaction.begin();
    transaction.reset();
    expect(transaction.pending).toBeNull();
    expect(transaction.isDirty({ id: 1, opacity: 0 })).toBe(false);
    expect(transaction.settle(undefined)).toBeNull();
  });
});

it('keeps standalone opacity transactions synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/opacity-transaction.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/opacity-transaction.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
