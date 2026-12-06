import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createTouchTracker } from './engine/pointer-input';
import { createTouchNavigation } from './engine/touch-navigation';

function fixture() {
  const touches = createTouchTracker();
  const navigation = createTouchNavigation(touches);
  const first = { pointerId: 1, preventDefault: vi.fn() };
  const second = { pointerId: 2, preventDefault: vi.fn() };
  const move = {
    localPoint: () => ({ x: 0, y: 0 }),
    beginPan: vi.fn(),
    zoom: vi.fn(),
    drag: vi.fn(),
  };
  const end = { begin: vi.fn(), finishPan: vi.fn(), start: vi.fn(), resize: vi.fn() };
  const cancel = vi.fn();
  return { navigation, first, second, move, end, cancel };
}

describe('Paint touch navigation lifecycle', () => {
  it('defers click-only tools until a single finger is released', () => {
    const { navigation, first, end, cancel } = fixture();
    expect(navigation.begin(first, { x: 0, y: 0 }, () => true, cancel)).toBe('defer');
    expect(navigation.end(first, false, end)).toBe(true);
    expect(end.start).toHaveBeenCalledWith(first);
    expect(end.resize).toHaveBeenCalledOnce();
  });

  it('turns a deferred click into panning only after crossing the slop threshold', () => {
    const { navigation, first, move, end, cancel } = fixture();
    navigation.begin(first, { x: 0, y: 0 }, () => true, cancel);
    navigation.move(first, { x: 8, y: 0 }, move);
    expect(move.beginPan).not.toHaveBeenCalled();
    navigation.move(first, { x: 9, y: 0 }, move);
    expect(move.beginPan).toHaveBeenCalledWith(9, 0);
    navigation.end(first, false, end);
    expect(end.finishPan).toHaveBeenCalledWith(false);
    expect(end.start).not.toHaveBeenCalled();
  });

  it('cancels a deferred action on pinch and resumes one-finger navigation', () => {
    const { navigation, first, second, move, end, cancel } = fixture();
    navigation.begin(first, { x: 0, y: 0 }, () => true, cancel);
    expect(navigation.begin(second, { x: 10, y: 0 }, () => true, cancel)).toBe('navigate');
    expect(cancel).toHaveBeenCalledOnce();
    navigation.move(second, { x: 20, y: 0 }, move);
    expect(move.zoom).toHaveBeenCalledWith(2, { x: 5, y: 0 }, { x: 10, y: 0 });
    navigation.end(second, false, end);
    expect(end.begin).toHaveBeenCalledOnce();
    navigation.move(first, { x: 2, y: 3 }, move);
    expect(move.drag).toHaveBeenCalledWith(2, 3);
    navigation.end(first, true, end);
    expect(end.finishPan).toHaveBeenCalledWith(true);
    expect(navigation.navigating).toBe(false);
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/touch-navigation.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/touch-navigation.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
