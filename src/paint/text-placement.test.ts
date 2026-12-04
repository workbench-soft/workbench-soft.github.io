import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { placeEditableText } from './engine/text-placement';
import type { TextMetadata } from './engine/text-lifecycle';

function fixture() {
  const settings = {
    message: '  Hello world  ',
    font: vi.fn(() => ' '),
    color: () => '#112233',
    size: () => 48,
    bold: () => true,
    italic: () => false,
    opacity: vi.fn(() => 0.5),
  };
  const ports = {
    blocked: vi.fn(() => false),
    focusText: vi.fn(),
    validText: vi.fn(() => true),
    layerRoom: vi.fn(() => true),
    commit: vi.fn((_metadata: TextMetadata, _name: string, opacity: () => number) => opacity()),
    clearMask: vi.fn(),
    say: vi.fn(),
  };
  const point = { x: 20, y: 30 };
  return { settings, ports, point };
}

describe('Paint text placement', () => {
  it('creates editable metadata with the original wording, normalized font and bounded layer name', () => {
    const { settings, ports, point } = fixture();
    settings.message = '  ' + 'x'.repeat(50) + '  ';
    placeEditableText(point, settings, ports);
    expect(ports.commit).toHaveBeenCalledWith(
      {
        value: settings.message,
        font: 'sans-serif',
        color: '#112233',
        x: 20,
        y: 30,
        sx: 1,
        sy: 1,
        size: 48,
        bold: true,
        italic: false,
      },
      'x'.repeat(40),
      settings.opacity,
    );
    expect(ports.clearMask).toHaveBeenCalledOnce();
    expect(ports.say).toHaveBeenCalledWith('Editable text layer created.');
  });

  it('blocks shared edits without reading text settings', () => {
    const { settings, ports, point } = fixture();
    ports.blocked.mockReturnValue(true);
    placeEditableText(point, settings, ports);
    expect(settings.font).not.toHaveBeenCalled();
    expect(ports.commit).not.toHaveBeenCalled();
    expect(ports.clearMask).not.toHaveBeenCalled();
  });

  it('focuses the text input for blank content without allocating a layer', () => {
    const { settings, ports, point } = fixture();
    settings.message = '  ';
    placeEditableText(point, settings, ports);
    expect(ports.focusText).toHaveBeenCalledOnce();
    expect(settings.font).not.toHaveBeenCalled();
    expect(ports.layerRoom).not.toHaveBeenCalled();
    expect(ports.commit).not.toHaveBeenCalled();
  });

  it('leaves the selection intact when validation or layer capacity rejects placement', () => {
    const { settings, ports, point } = fixture();
    ports.validText.mockReturnValueOnce(false);
    placeEditableText(point, settings, ports);
    expect(ports.layerRoom).not.toHaveBeenCalled();
    ports.layerRoom.mockReturnValueOnce(false);
    placeEditableText(point, settings, ports);
    expect(ports.commit).not.toHaveBeenCalled();
    expect(ports.clearMask).not.toHaveBeenCalled();
    expect(settings.opacity).not.toHaveBeenCalled();
  });

  it('keeps standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/text-placement.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/text-placement.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
