import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createViewChanges, createViewScheduler } from './engine/view-scheduler';

describe('Paint view scheduling', () => {
  it('coalesces repeated updates into one frame and allows later scheduling', () => {
    const paint = vi.fn();
    const callbacks: (() => void)[] = [];
    const request = vi.fn((callback: () => void) => callbacks.push(callback));
    const scheduler = createViewScheduler(request, vi.fn(), paint);
    scheduler.schedule();
    scheduler.schedule();
    expect(request).toHaveBeenCalledOnce();
    expect(scheduler.pending()).toBe(true);
    callbacks[0]();
    expect(paint).toHaveBeenCalledOnce();
    expect(scheduler.pending()).toBe(false);
    scheduler.schedule();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('cancels queued frames on synchronous flush and paints even when idle', () => {
    const cancel = vi.fn();
    const paint = vi.fn();
    const scheduler = createViewScheduler(() => 42, cancel, paint);
    scheduler.schedule();
    scheduler.flush();
    expect(cancel).toHaveBeenCalledWith(42);
    expect(scheduler.pending()).toBe(false);
    scheduler.flush();
    expect(cancel).toHaveBeenCalledOnce();
    expect(paint).toHaveBeenCalledTimes(2);
  });

  it('updates dimensions only on resize and zoom presentation on resize or zoom', () => {
    const changes = createViewChanges();
    expect(changes(100, 50, 1)).toEqual({ sizeChanged: true, zoomChanged: true });
    expect(changes(100, 50, 1)).toEqual({ sizeChanged: false, zoomChanged: false });
    expect(changes(100, 50, 2)).toEqual({ sizeChanged: false, zoomChanged: true });
    expect(changes(200, 50, 2)).toEqual({ sizeChanged: true, zoomChanged: true });
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/view-scheduler.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/view-scheduler.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
