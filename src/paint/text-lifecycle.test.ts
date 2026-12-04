import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { editTextLayer, renderTextSurface, type TextMetadata } from './engine/text-lifecycle';

function fixture() {
  const metadata: TextMetadata = {
    value: 'Old',
    font: 'serif',
    size: 12,
    color: '#000000',
    x: 5,
    y: 7,
    sx: 2,
    sy: 3,
    bold: true,
  };
  const ports = {
    busy: vi.fn(() => false),
    canEdit: vi.fn(() => true),
    currentText: vi.fn(() => metadata),
    layerRoom: vi.fn(() => true),
    defaultText: () => metadata,
    generation: vi.fn(() => 1),
    activeId: vi.fn(() => 2),
    request: vi.fn(async () => ({ value: 'New', font: ' ', size: '24' })),
    validText: vi.fn(() => true),
    commit: vi.fn(),
    chooseTransform: vi.fn(),
    say: vi.fn(),
  };
  return { metadata, ports };
}

describe('Paint editable text lifecycle', () => {
  it('preserves text transformation and styling on edit', async () => {
    const { metadata, ports } = fixture();
    await editTextLayer(false, ports);
    expect(ports.commit).toHaveBeenCalledWith({ ...metadata, value: 'New', font: 'sans-serif', size: 24 }, false);
    expect(ports.chooseTransform).toHaveBeenCalledOnce();
  });

  it('rejects edits after switching documents or layers while the dialog is open', async () => {
    const { ports } = fixture();
    ports.request.mockImplementation(async () => {
      ports.activeId.mockReturnValue(3);
      return { value: 'New', font: 'serif', size: '24' };
    });
    await editTextLayer(false, ports);
    expect(ports.commit).not.toHaveBeenCalled();
  });

  it('does not allocate another layer when the capacity limit is reached', async () => {
    const { ports } = fixture();
    ports.layerRoom.mockReturnValue(false);
    await editTextLayer(true, ports);
    expect(ports.request).not.toHaveBeenCalled();
    expect(ports.commit).not.toHaveBeenCalled();
  });

  it('renders multiline affine text and records its unclipped bounds', () => {
    const { metadata } = fixture();
    const context = { translate: vi.fn(), transform: vi.fn(), scale: vi.fn(), fillText: vi.fn() };
    const canvas = { width: 0, height: 0, getContext: () => context } as unknown as HTMLCanvasElement;
    const remember = vi.fn();
    const text: TextMetadata = { ...metadata, value: 'First\nSecond', matrix: [1, 0, 0, 1] };
    expect(
      renderTextSurface(
        text,
        100,
        80,
        () => canvas,
        () => '12px serif',
        remember,
      ),
    ).toBe(canvas);
    expect(context.translate).toHaveBeenCalledWith(5, 7);
    expect(context.transform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
    expect(context.scale).not.toHaveBeenCalled();
    expect(context.fillText).toHaveBeenNthCalledWith(2, 'Second', 0, 12 * 1.2);
    expect(remember).toHaveBeenCalledWith(canvas, text);
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/text-lifecycle.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/text-lifecycle.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
