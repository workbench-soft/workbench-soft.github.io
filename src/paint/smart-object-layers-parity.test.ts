import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { objectMetadata } from './engine/smart-object-layers';

describe('Paint canonical object layer metadata', () => {
  it('preserves the standalone runtime exactly after TypeScript erasure', () => {
    const source = readFileSync(new URL('./engine/smart-object-layers.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/smart-object-layers.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });

  it('preserves explicit false and accepts only bounded string provenance', () => {
    const key = 'x'.repeat(128);
    expect(objectMetadata({ name: 'Old selection', objectLayer: false, objectOrigin: 42, objectSourceKey: key })).toEqual(
      { objectLayer: false, objectSourceKey: key },
    );
    expect(objectMetadata({ name: 'Old selection', objectOrigin: key + 'x' })).toEqual({ objectLayer: true });
  });
});
