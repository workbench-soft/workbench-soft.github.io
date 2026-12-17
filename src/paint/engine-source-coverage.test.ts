import { existsSync, readFileSync, readdirSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { paintEngineModules } from '../../scripts/paint-engine-modules.mjs';

it('registers a canonical TypeScript source for every standalone Paint engine module', () => {
  const runtime = readdirSync(new URL('../../public/paint/modules/', import.meta.url))
    .filter((name) => name.endsWith('.js'))
    .map((name) => name.slice(0, -3))
    .sort();
  expect([...paintEngineModules].sort()).toEqual(runtime);
  const missing = runtime.filter((name) => !existsSync(new URL('./engine/' + name + '.ts', import.meta.url)));
  expect(missing).toEqual([]);
});

it('keeps canonical engine modules independent of React packages', () => {
  for (const name of paintEngineModules) {
    const source = ts.createSourceFile(
      name + '.ts',
      readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8'),
      ts.ScriptTarget.ESNext,
      true,
    );
    const imports = source.statements.filter(ts.isImportDeclaration);
    const dependencies = imports
      .map((item) => item.moduleSpecifier)
      .filter(ts.isStringLiteral)
      .map((item) => item.text);
    expect(
      dependencies.filter((item) => /^(react|react-dom)(\/|$)/.test(item)),
      name,
    ).toEqual([]);
  }
});

it('imports React-owned UI contracts as types only', () => {
  for (const name of paintEngineModules) {
    const source = ts.createSourceFile(
      name + '.ts',
      readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8'),
      ts.ScriptTarget.ESNext,
      true,
    );
    const uiImports = source.statements.filter(
      (item): item is ts.ImportDeclaration =>
        ts.isImportDeclaration(item) &&
        ts.isStringLiteral(item.moduleSpecifier) &&
        item.moduleSpecifier.text.includes('/ui/'),
    );
    expect(
      uiImports.filter((item) => !item.importClause?.isTypeOnly),
      name,
    ).toEqual([]);
  }
});
