import { describe, expect, it, vi } from 'vitest';
import { placeEditableText } from './engine/text-placement';
import type { TextMetadata } from './engine/text-lifecycle';

function fixture() {
  const settings = {
    message: vi.fn<() => string>(() => '  ' + 'x'.repeat(50) + '  '),
    font: vi.fn<() => string>(() => ' '),
    color: () => '#112233',
    size: () => 48,
    bold: () => true,
    italic: () => false,
    opacity: vi.fn<() => number>(() => 0.5),
  };
  const ports = {
    blocked: vi.fn<() => boolean>(() => false),
    focusText: vi.fn<() => void>(),
    validText: vi.fn<(metadata: TextMetadata) => boolean>(() => true),
    layerRoom: vi.fn<() => boolean>(() => true),
    commit: vi.fn<(metadata: TextMetadata, name: string, opacity: () => number) => boolean>(
      (_metadata, _name, opacity) => opacity() === 0.5,
    ),
    say: vi.fn<(message: string) => void>(),
  };
  return { settings, ports, point: { x: 20, y: 30 } };
}

describe('Paint text placement', () => {
  it('creates editable metadata and a bounded layer name after an accepted transaction', () => {
    const { settings, ports, point } = fixture();
    placeEditableText(point, settings, ports);
    expect(ports.commit).toHaveBeenCalledExactlyOnceWith(
      {
        value: '  ' + 'x'.repeat(50) + '  ',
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
    expect(ports.say).toHaveBeenCalledExactlyOnceWith('Editable text layer created.');
  });

  it('blocks shared edits before reading any settings', () => {
    const { settings, ports, point } = fixture();
    ports.blocked.mockReturnValue(true);
    placeEditableText(point, settings, ports);
    expect(settings.message).not.toHaveBeenCalled();
    expect(ports.commit).not.toHaveBeenCalled();
  });

  it('focuses blank input without reading other settings or allocating a layer', () => {
    const { settings, ports, point } = fixture();
    settings.message.mockReturnValue('  ');
    placeEditableText(point, settings, ports);
    expect(ports.focusText).toHaveBeenCalledOnce();
    expect(settings.font).not.toHaveBeenCalled();
    expect(ports.layerRoom).not.toHaveBeenCalled();
    expect(ports.commit).not.toHaveBeenCalled();
  });

  it('rejects invalid metadata before capacity or opacity work', () => {
    const { settings, ports, point } = fixture();
    ports.validText.mockReturnValue(false);
    placeEditableText(point, settings, ports);
    expect(ports.layerRoom).not.toHaveBeenCalled();
    expect(ports.commit).not.toHaveBeenCalled();
    expect(settings.opacity).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledExactlyOnceWith('Invalid text or font size.');
  });

  it('does not claim success when capacity or the transaction refuses the layer', () => {
    const { settings, ports, point } = fixture();
    ports.layerRoom.mockReturnValueOnce(false);
    placeEditableText(point, settings, ports);
    expect(ports.commit).not.toHaveBeenCalled();
    ports.commit.mockReturnValue(false);
    placeEditableText(point, settings, ports);
    expect(ports.commit).toHaveBeenCalledOnce();
    expect(settings.opacity).not.toHaveBeenCalled();
    expect(ports.say).not.toHaveBeenCalled();
  });
});
