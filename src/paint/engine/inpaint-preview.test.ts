import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { afterEach, expect, it, vi } from 'vitest';
import { reviewInpaint } from './inpaint-preview.js';

afterEach(() => vi.unstubAllGlobals());

it('renders and clears the Inpaint preview through its owner document', async () => {
  class FakeImageData {
    constructor(
      readonly data: Uint8ClampedArray,
      readonly width: number,
      readonly height: number,
    ) {}
  }
  vi.stubGlobal('ImageData', FakeImageData);
  const beforeImage = { src: '', alt: '', removeAttribute: vi.fn() };
  const afterImage = { src: '', alt: '', removeAttribute: vi.fn() };
  const beforeLabel = { textContent: '' };
  const afterLabel = { textContent: '' };
  const panel = {
    hidden: false,
    querySelector: (selector: string) => {
      if (selector === '#aiPreviewBefore') return beforeImage;
      if (selector === '#aiPreviewAfter') return afterImage;
      if (selector === '#aiPreviewBeforeLabel') return beforeLabel;
      if (selector === '#aiPreviewAfterLabel') return afterLabel;
      return null;
    },
  };
  const applyButton = { focus: vi.fn() };
  class FakeDialog {
    querySelector(selector: string) {
      return selector === '#aiPreview' ? panel : selector === '#aiGenerate' ? applyButton : null;
    }
    contains(target: unknown) {
      return target === this;
    }
  }
  const dialog = new FakeDialog();
  const context = { putImageData: vi.fn() };
  const canvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => context),
    toDataURL: vi.fn(() => 'data:image/png;base64,preview'),
  };
  const ownerDocument = {
    defaultView: { HTMLDialogElement: FakeDialog },
    activeElement: dialog,
    body: {},
    createElement: vi.fn(() => canvas),
    getElementById: vi.fn(() => dialog),
  } as unknown as Document;
  const original = new FakeImageData(new Uint8ClampedArray([1, 2, 3, 255]), 1, 1) as unknown as ImageData;
  const resultPixels = new FakeImageData(new Uint8ClampedArray([4, 5, 6, 255]), 1, 1) as unknown as ImageData;
  const previews: { apply(): void }[] = [];
  const updates: Array<{ status: string; hasPreview: boolean }> = [];
  const pending = reviewInpaint(
    {
      original,
      result: resultPixels,
      bounds: { left: 0, top: 0, width: 1, height: 1 },
      signal: new AbortController().signal,
      ownerDocument,
    },
    'en',
    (value, status) => {
      if (value) previews.push(value);
      updates.push({ status, hasPreview: Boolean(value) });
    },
  );

  expect(ownerDocument.createElement).toHaveBeenCalledWith('canvas');
  expect(ownerDocument.getElementById).toHaveBeenCalledWith('aiDialog');
  expect(panel.hidden).toBe(false);
  expect(beforeImage.src).toBe('data:image/png;base64,preview');
  expect(afterImage.src).toBe('data:image/png;base64,preview');
  expect(applyButton.focus).toHaveBeenCalledOnce();
  previews[0]?.apply();

  await expect(pending).resolves.toBe(true);
  expect(panel.hidden).toBe(true);
  expect(beforeImage.removeAttribute).toHaveBeenCalledWith('src');
  expect(afterImage.removeAttribute).toHaveBeenCalledWith('src');
  expect(updates.at(-1)).toEqual({ status: '', hasPreview: false });
});

it('keeps the standalone Inpaint review runtime synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./inpaint-preview.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../../public/paint/modules/inpaint-preview.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
