import ts from 'typescript';
import { expect, it } from 'vitest';
import { ambientCompilerOptions, countAmbientBrowserAccesses } from './module-ambient-browser';

it('counts ambient browser globals but excludes local bindings and property names', () => {
  const name = 'ambient-fixture.ts';
  const source = ts.createSourceFile(
    name,
    [
      'export function local(document: { width: number }) { return document.width; }',
      'export function localWindow(window: { height: number }) { return window.height; }',
      'export const focused = () => document.activeElement;',
      'export const viewport = () => window.innerWidth;',
      'export const bareDocument = document;',
      'export const bareWindow = window;',
      'export const globalDocument = () => globalThis.document;',
      'export const globalWindow = () => globalThis.window;',
      'let uninitialized;',
      'const globals = globalThis;',
      'const nestedGlobals = globals;',
      'const { document: extractedDocument } = globalThis;',
      'const { window: extractedWindow } = globals;',
      "const { 'document': quotedDocument } = globals;",
      'export const aliasDocument = () => globals.document;',
      'export const chainedWindow = () => nestedGlobals["window"];',
      `export const bracketDocument = () => globalThis['document'];`,
      `export const bracketWindow = () => globalThis['window'];`,
      'export function localGlobalThis(globalThis) { return globalThis.document; }',
      'export const members = ({ document: 1, window: 2 }).document;',
    ].join('\n'),
    ts.ScriptTarget.ESNext,
    true,
  );
  const host = ts.createCompilerHost(ambientCompilerOptions);
  host.getSourceFile = (path) => (path === name ? source : undefined);
  const program = ts.createProgram([name], ambientCompilerOptions, host);
  expect(countAmbientBrowserAccesses(source, program.getTypeChecker())).toBe(13);
});
