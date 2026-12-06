import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('keeps shared editor engine modules identical across compiled and static launchers', () => {
  const compile = (source: string) =>
    ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true },
    }).outputText;
  for (const name of [
    'shared-editor-binding',
    'shared-editor-attachment',
    'shared-editor-surface',
    'shared-layer-projection',
    'share-source',
    'shared-source-capture',
    'shared-document-diff',
    'shared-document-edits',
    'shared-document-rollback',
    'shared-masked-result',
    'shared-object-surface',
  ]) {
    const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
    expect(compile(runtime)).toBe(compile(source));
  }
});
