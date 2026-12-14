import ts from 'typescript';
import { expect, it } from 'vitest';
import { ambientCompilerOptions, countAmbientBrowserAccesses } from './module-ambient-browser';

it('counts actual ambient browser access and excludes locally bound names', () => {
  const name = 'ambient-fixture.ts';
  const source = ts.createSourceFile(
    name,
    [
      'export function local(document: { width: number }) { return document.width; }',
      'export function localWindow(window: { height: number }) { return window.height; }',
      'export const focused = () => document.activeElement;',
      'export const viewport = () => window.innerWidth;',
    ].join('\n'),
    ts.ScriptTarget.ESNext,
    true,
  );
  const host = ts.createCompilerHost(ambientCompilerOptions);
  host.getSourceFile = (path) => (path === name ? source : undefined);
  const program = ts.createProgram([name], ambientCompilerOptions, host);
  expect(countAmbientBrowserAccesses(source, program.getTypeChecker())).toBe(2);
});
