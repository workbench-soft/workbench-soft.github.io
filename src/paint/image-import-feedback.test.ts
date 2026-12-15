import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { beginImageImportFeedback, waitForImportPaint } from './engine/image-import-feedback';

describe('Paint import feedback', () => {
  it('shows an indeterminate named progress region and releases it once', () => {
    const region = { setAttribute: vi.fn(), removeAttribute: vi.fn() };
    const message = { textContent: '' };
    const progress = { hidden: true };
    const elements = new Map<string, unknown>([
      ['imageImportFeedback', region],
      ['imageImportMessage', message],
      ['imageImportProgress', progress],
    ]);
    const root = { getElementById: (id: string) => (elements.get(id) ?? null) as HTMLElement | null };
    const finish = beginImageImportFeedback(root)!;
    expect(message.textContent).toBe('Opening image…');
    expect(progress.hidden).toBe(false);
    expect(region.setAttribute).toHaveBeenCalledWith('data-loading', '');
    expect(beginImageImportFeedback(root)).toBeUndefined();
    finish();
    expect(message.textContent).toBe('');
    expect(progress.hidden).toBe(true);
    expect(region.removeAttribute).toHaveBeenCalledWith('data-loading');
    const next = beginImageImportFeedback(root)!;
    finish();
    expect(progress.hidden).toBe(false);
    next();
    expect(progress.hidden).toBe(true);
  });

  it('uses the owning window for animation and timer work', async () => {
    let frame!: FrameRequestCallback;
    const timers: (() => void)[] = [];
    const view = {
      requestAnimationFrame: vi.fn((callback: FrameRequestCallback) => {
        frame = callback;
        return 1;
      }),
      cancelAnimationFrame: vi.fn(),
      setTimeout: vi.fn((callback: TimerHandler) => {
        timers.push(callback as () => void);
        return timers.length;
      }),
      clearTimeout: vi.fn(),
    } as unknown as Window;
    const ownerDocument = { visibilityState: 'visible', defaultView: view } as Document;
    const pending = waitForImportPaint(ownerDocument);
    frame(0);
    expect(timers).toHaveLength(2);
    timers[1]?.();
    await pending;
    expect(view.clearTimeout).toHaveBeenCalledWith(1);
  });

  it('skips animation for hidden documents and missing owner windows', async () => {
    const requestAnimationFrame = vi.fn();
    await waitForImportPaint({
      visibilityState: 'hidden',
      defaultView: { requestAnimationFrame } as unknown as Window,
    } as Document);
    await waitForImportPaint({ visibilityState: 'visible', defaultView: null } as Document);
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('keeps the generated feedback module synchronized', () => {
    const source = readFileSync(new URL('./engine/image-import-feedback.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(
      new URL('../../public/paint/modules/image-import-feedback.js', import.meta.url),
      'utf8',
    );
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
