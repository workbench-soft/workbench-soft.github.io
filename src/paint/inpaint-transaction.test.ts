import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { assertInpaintTarget, createInpaintRequest } from './engine/inpaint-transaction';

function fixture() {
  let active: AbortController | null = null;
  const ports = {
    current: () => active,
    set: (next: AbortController | null) => {
      active = next;
    },
    busy: vi.fn(),
    error: vi.fn(),
  };
  return ports;
}

describe('Paint inpaint transaction', () => {
  it('releases request ownership and busy state on completion', () => {
    const ports = fixture();
    const request = createInpaintRequest(ports);
    expect(request.current()).toBe(true);
    request.finish();
    expect(request.current()).toBe(false);
    expect(ports.current()).toBeNull();
    expect(ports.busy).toHaveBeenCalledWith(false);
  });

  it('ignores errors and completion from superseded requests', () => {
    const ports = fixture();
    const first = createInpaintRequest(ports);
    const next = createInpaintRequest(ports);
    first.fail(Error('stale'));
    first.finish();
    expect(ports.error).not.toHaveBeenCalled();
    expect(ports.busy).not.toHaveBeenCalled();
    expect(next.current()).toBe(true);
  });

  it('suppresses cancelled request errors', () => {
    const ports = fixture();
    const request = createInpaintRequest(ports);
    ports.current()?.abort();
    request.fail(Error('cancelled'));
    expect(request.current()).toBe(false);
    expect(ports.error).not.toHaveBeenCalled();
  });

  it('rejects changed document and selection before applying pixels', () => {
    const before = {
      activeId: 1,
      layers: [{}],
      width: 1,
      height: 1,
      pixels: new Uint8ClampedArray([1, 2, 3, 4]),
      selection: new Uint8ClampedArray([0, 0, 0, 255]),
    };
    const current = { ...before, editable: true, selected: true };
    const same = (a: Uint8ClampedArray, b: Uint8ClampedArray) => a.every((value, i) => value === b[i]);
    expect(() => assertInpaintTarget(before, current, same)).not.toThrow();
    expect(() => assertInpaintTarget(before, { ...current, activeId: 2 }, same)).toThrow('selection changed');
    expect(() => assertInpaintTarget(before, { ...current, layers: [{}] }, same)).toThrow('selection changed');
    expect(() => assertInpaintTarget(before, { ...current, selected: false }, same)).toThrow('selection changed');
    expect(() => assertInpaintTarget(before, { ...current, selection: new Uint8ClampedArray(4) }, same)).toThrow(
      'selection changed',
    );
  });

  it('does not capture expensive pixels when document identity already changed', () => {
    const pixels = vi.fn(() => new Uint8ClampedArray(4));
    const before = { activeId: 1, layers: [], width: 1, height: 1, pixels: pixels(), selection: pixels() };
    pixels.mockClear();
    const current = {
      ...before,
      editable: true,
      selected: true,
      width: 2,
      get pixels() {
        return pixels();
      },
    };
    expect(() => assertInpaintTarget(before, current, () => true)).toThrow();
    expect(pixels).not.toHaveBeenCalled();
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/inpaint-transaction.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/inpaint-transaction.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
