import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { dispatchSmartReply, smartPromptGeometry } from './engine/smart-worker-dispatch';

const events = () => ({ progress: vi.fn(), error: vi.fn(), invalid: vi.fn(), result: vi.fn() });

describe('Paint smart selection worker dispatch', () => {
  it('maps prompt coordinates to the capped worker image', () => {
    expect(smartPromptGeometry({ x: 1999, y: 999 }, 2000, 1000)).toEqual({ pw: 1024, ph: 512, x: 1023, y: 511 });
    expect(smartPromptGeometry({ x: 5, y: 4 }, 10, 10)).toEqual({ pw: 10, ph: 10, x: 5, y: 4 });
  });

  it('ignores stale replies and unknown progress phases', () => {
    const target = events();
    dispatchSmartReply({ id: 1, error: 'old' }, 2, true, 2, 2, target);
    dispatchSmartReply({ id: 2, phase: 'loading' }, 2, false, 2, 2, target);
    dispatchSmartReply({ id: 2, phase: 'unknown' }, 2, true, 2, 2, target);
    dispatchSmartReply({ id: 2, phase: 'constructor' }, 2, true, 2, 2, target);
    dispatchSmartReply(null, 2, true, 2, 2, target);
    dispatchSmartReply({ id: '2', error: 5 }, 2, true, 2, 2, target);
    expect(target.error).not.toHaveBeenCalled();
    expect(target.progress).not.toHaveBeenCalled();
    expect(target.invalid).not.toHaveBeenCalled();
  });

  it('reports known progress, errors and invalid mask dimensions', () => {
    const target = events();
    dispatchSmartReply({ id: 2, phase: 'encoding' }, 2, true, 2, 2, target);
    dispatchSmartReply({ id: 2, error: 'failed' }, 2, true, 2, 2, target);
    dispatchSmartReply({ id: 2, w: 2, h: 2, mask: new Uint8Array(3) }, 2, true, 2, 2, target);
    expect(target.progress).toHaveBeenCalledWith('Analyzing image…');
    expect(target.error).toHaveBeenCalledWith('failed');
    expect(target.invalid).toHaveBeenCalledExactlyOnceWith('Unexpected mask size.');
    expect(target.result).not.toHaveBeenCalled();
  });

  it('dispatches a valid mask and fallback flag', () => {
    const target = events();
    const mask = new Uint8Array([0, 255, 255, 0]);
    dispatchSmartReply({ id: 2, w: 2, h: 2, mask, fallback: true }, 2, true, 2, 2, target);
    expect(target.result).toHaveBeenCalledWith(mask, true);
  });

  it.each([{ phase: [] }, { error: 5 }, { error: '' }, { fallback: 'yes' }])(
    'rejects an ill-typed field on the active reply (%j)',
    (fields) => {
      const target = events();
      dispatchSmartReply({ id: 2, w: 2, h: 2, mask: new Uint8Array(4), ...fields }, 2, true, 2, 2, target);
      expect(target.invalid).toHaveBeenCalledExactlyOnceWith('Could not read the recognition result.');
      expect(target.progress).not.toHaveBeenCalled();
      expect(target.error).not.toHaveBeenCalled();
      expect(target.result).not.toHaveBeenCalled();
    },
  );

  it.each([{ mask: [0, 255, 255, 0] }, { mask: new Uint16Array(4) }, { mask: { length: 4 } }])(
    'rejects a lookalike mask (%j)',
    ({ mask }) => {
      const target = events();
      dispatchSmartReply({ id: 2, w: 2, h: 2, mask }, 2, true, 2, 2, target);
      expect(target.invalid).toHaveBeenCalledExactlyOnceWith('Unexpected mask size.');
      expect(target.result).not.toHaveBeenCalled();
    },
  );

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/smart-worker-dispatch.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(
      new URL('../../public/paint/modules/smart-worker-dispatch.js', import.meta.url),
      'utf8',
    );
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
