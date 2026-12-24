import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { createRetouchSession } from './retouch-session.js';
import { testRaster } from './smudge-test-fixture.js';

describe('Paint lazy retouch session', () => {
  it('starts a synchronous exposure stroke only on the admitted raster', () => {
    const raster = testRaster(() => [100, 100, 100, 255]);
    const point = { x: 30.5, y: 16.5 };
    const session = createRetouchSession({ kind: 'dodge', width: 8, feather: 0, strength: 1 }, point, raster);
    expect(session.initialRegion).not.toBeNull();
    expect(raster.at(30, 16)[0]).toBeGreaterThan(100);
    expect(raster.at(0, 0)).toEqual([100, 100, 100, 255]);
    expect(session.move({ x: 40.5, y: 16.5 })).not.toBeNull();
    session.finish();
    expect(session.move({ x: 50.5, y: 16.5 })).toBeNull();
  });

  it('limits an exposure stroke to the chosen tones', () => {
    const gesture = { kind: 'burn', width: 8, feather: 0, strength: 1 };
    const point = { x: 30.5, y: 16.5 };
    for (const [tone, changes] of [
      ['shadows', true],
      ['highlights', false],
    ] as const) {
      const raster = testRaster(() => [45, 45, 45, 255]);
      createRetouchSession(gesture, point, raster, undefined, tone).finish();
      expect(raster.at(30, 16)[0] < 45).toBe(changes);
    }
  });

  it('keeps the standalone session in sync with its canonical source', () => {
    const source = readFileSync(new URL('./retouch-session.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../../public/paint/modules/retouch-session.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
