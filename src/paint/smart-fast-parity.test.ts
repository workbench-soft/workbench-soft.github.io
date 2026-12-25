import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { fastObjectMask } from './engine/smart-fast-selection';
import { inkComponents, groupInk } from './engine/smart-ink-components';

const modules = [
  'smart-fast-selection',
  'smart-ink',
  'smart-ink-components',
  'smart-ink-drawn',
  'smart-illustration',
  'smart-illustration-ink',
];
const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;

describe('Paint canonical fast selection', () => {
  it.each(modules)('keeps %s synchronized with its standalone worker module', (name) => {
    const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
    expect(compile(runtime)).toBe(compile(source));
  });

  it('retains diagonal connectivity, holes and exact component dimensions', () => {
    const bits = Uint8Array.from([255, 0, 0, 0, 255, 0, 0, 0, 255]);
    const { labels, parts } = inkComponents(bits, 3, 3, 1, 1);
    expect([...labels]).toEqual([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    expect(parts).toEqual([{ id: 1, left: 0, right: 2, top: 0, bottom: 2, area: 3, near: 0, width: 3, height: 3 }]);
    expect(groupInk([], 6, 10, 10, 0, 0)).toBeNull();
    expect([...bits]).toEqual([255, 0, 0, 0, 255, 0, 0, 0, 255]);
  });

  it('rejects absent or inconsistent images and fractional prompts without altering pixels', () => {
    const rgba = new Uint8ClampedArray(16);
    expect(fastObjectMask(null, 2, 2, 0, 0)).toBeNull();
    expect(fastObjectMask(undefined, 2, 2, 0, 0)).toBeNull();
    expect(fastObjectMask(rgba, 3, 2, 0, 0)).toBeNull();
    expect(fastObjectMask(rgba, 2, 2, 0.5, 0)).toBeNull();
    expect(fastObjectMask(rgba, 2, 2, 0, 0)).toBeNull();
    expect(rgba).toEqual(new Uint8ClampedArray(16));
  });
});
