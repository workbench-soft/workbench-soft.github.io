import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { featherCoverage } from './engine/mask-feather';

describe('Paint portable feather coverage', () => {
  it('softens only the original operand and keeps an opaque interior', () => {
    const width = 64;
    const height = 48;
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 8; y < 40; y++) for (let x = 8; x < 56; x++) data[(y * width + x) * 4 + 3] = 255;
    const alpha = (x: number, y: number) => data[(y * width + x) * 4 + 3];
    featherCoverage(data, width, height, 3);
    expect(alpha(7, 24)).toBe(0);
    expect(alpha(8, 24)).toBeGreaterThan(0);
    expect(alpha(8, 24)).toBeLessThan(255);
    expect(alpha(32, 24)).toBe(255);
    expect(alpha(8, 24)).toBe(alpha(55, 24));
  });

  it('never adds coverage to holes or increases partial alpha', () => {
    const data = new Uint8ClampedArray(7 * 7 * 4);
    for (let i = 3; i < data.length; i += 4) data[i] = 128;
    data[(3 * 7 + 3) * 4 + 3] = 0;
    featherCoverage(data, 7, 7, 2);
    expect(data[(3 * 7 + 3) * 4 + 3]).toBe(0);
    expect(data.every((value) => value <= 128)).toBe(true);
  });

  it('leaves a zero-radius mask unchanged and handles tiny images', () => {
    const data = new Uint8ClampedArray([255, 255, 255, 255]);
    featherCoverage(data, 1, 1, 0);
    expect(data[3]).toBe(255);
    featherCoverage(data, 1, 1, 64);
    expect(data[3]).toBe(0);
  });

  it('keeps the generated runtime synchronized', () => {
    const source = readFileSync(new URL('./engine/mask-feather.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/mask-feather.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
