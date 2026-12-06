import { describe, expect, it, vi } from 'vitest';
import { placeEditableText } from './engine/text-placement';
import type { TextMetadata } from './engine/text-lifecycle';

function fixture() {
  const settings = {
    message: vi.fn(() => '  ' + 'x'.repeat(50) + '  '),
    font: vi.fn(() => ' '),
    color: () => '#112233',
    size: () => 48,
    bold: () => true,
    italic: () => false,
    opacity: vi.fn(() => 0.5),
  };
  const ports = {
    allowed: vi.fn(() => true),
    focusText: vi.fn(),
    validText: vi.fn(() => true),
    layerRoom: vi.fn(() => true),
    commit: vi.fn((_metadata: TextMetadata, _name: string, _opacity: () => number) => true),
    say: vi.fn(),
  };
  return { settings, ports, point: { x: 20, y: 30 } };
}

describe('Paint typed text placement', () => {
  it('preserves text, normalizes the font and bounds the layer name', () => {
    const { settings, ports, point } = fixture();
    expect(placeEditableText(point, settings, ports)).toBe(true);
    expect(ports.commit).toHaveBeenCalledWith(
      {
        value: settings.message(),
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
    expect(ports.say).toHaveBeenCalledWith('Editable text layer created.');
  });

  it('checks shared access before reading any settings', () => {
    const { settings, ports, point } = fixture();
    ports.allowed.mockReturnValue(false);
    expect(placeEditableText(point, settings, ports)).toBe(false);
    expect(settings.message).not.toHaveBeenCalled();
    expect(ports.commit).not.toHaveBeenCalled();
  });

  it('focuses blank text without allocating a layer', () => {
    const { settings, ports, point } = fixture();
    settings.message.mockReturnValue('  ');
    expect(placeEditableText(point, settings, ports)).toBe(false);
    expect(ports.focusText).toHaveBeenCalledOnce();
    expect(ports.layerRoom).not.toHaveBeenCalled();
    expect(ports.commit).not.toHaveBeenCalled();
  });

  it('validates metadata and capacity before committing', () => {
    const { settings, ports, point } = fixture();
    ports.validText.mockReturnValueOnce(false);
    expect(placeEditableText(point, settings, ports)).toBe(false);
    expect(ports.layerRoom).not.toHaveBeenCalled();
    ports.layerRoom.mockReturnValueOnce(false);
    expect(placeEditableText(point, settings, ports)).toBe(false);
    expect(ports.commit).not.toHaveBeenCalled();
    expect(settings.opacity).not.toHaveBeenCalled();
  });

  it('does not announce a successful creation when the layer transaction rejects it', () => {
    const { settings, ports, point } = fixture();
    ports.commit.mockReturnValue(false);
    expect(placeEditableText(point, settings, ports)).toBe(false);
    expect(ports.say).not.toHaveBeenCalled();
  });
});
