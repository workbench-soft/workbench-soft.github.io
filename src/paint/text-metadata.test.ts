import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { validText } from './engine/text-metadata';
import type { TextMetadata } from './engine/text-lifecycle';

const text: TextMetadata = {
  value: 'Paint',
  font: 'sans-serif',
  color: '#aBc123',
  size: 48,
  x: -2,
  y: 0,
  sx: 1,
  sy: 1,
};

describe('Paint typed text metadata', () => {
  it('preserves nullable legacy data and accepts bounded text', () => {
    expect(validText(null)).toBeNull();
    expect(validText(undefined)).toBeUndefined();
    expect(validText({})).toBe(false);
    expect(validText(text)).toBe(true);
    expect(validText({ ...text, value: 'x'.repeat(4000), font: 'x'.repeat(200), size: 2048 })).toBe(true);
    expect(validText({ ...text, matrix: [1, 0, 0, 1] })).toBe(true);
  });

  it.each([
    { value: 'x'.repeat(4001) },
    { font: 'x'.repeat(201) },
    { color: '#abc' },
    { size: 2049 },
    { size: 0 },
    { x: Infinity },
    { y: NaN },
    { sx: 0 },
    { sy: -1 },
    { sx: '1' },
    { matrix: null },
    { matrix: [1, 0, 0] },
    { matrix: [1, 0, 0, NaN] },
  ])('rejects invalid text fields %j', (patch) => {
    expect(validText({ ...text, ...patch })).toBe(false);
  });

  it('keeps the standalone validator identical after TypeScript erasure', () => {
    const source = readFileSync(new URL('./engine/text-metadata.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/text-metadata.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
