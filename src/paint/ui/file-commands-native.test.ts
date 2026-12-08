import { describe, expect, it, vi } from 'vitest';
import { bindFileCommands, updateHistoryButtons } from '../engine/file-commands.js';

const button = () => ({ onclick: null as (() => unknown) | null, disabled: false });

describe('Paint native file commands', () => {
  it('dispatches commands, clears the input and releases native handlers', () => {
    const file = new File(['image'], 'image.png');
    const elements = {
      newButton: button(),
      openButton: button(),
      fileInput: {
        files: [file],
        value: 'selected',
        onchange: null as (() => void) | null,
        click: vi.fn(),
      },
      exportButton: button(),
      undoButton: button(),
      redoButton: button(),
    };
    const commands = { newImage: vi.fn(), openFile: vi.fn(), download: vi.fn(), undo: vi.fn(), redo: vi.fn() };
    const native = elements as unknown as Parameters<typeof bindFileCommands>[0];
    const release = bindFileCommands(native, commands);
    elements.newButton.onclick?.();
    elements.openButton.onclick?.();
    elements.fileInput.onchange?.();
    elements.exportButton.onclick?.();
    elements.undoButton.onclick?.();
    elements.redoButton.onclick?.();
    expect(commands.newImage).toHaveBeenCalledOnce();
    expect(elements.fileInput.click).toHaveBeenCalledOnce();
    expect(commands.openFile).toHaveBeenCalledExactlyOnceWith(file);
    expect(elements.fileInput.value).toBe('');
    expect(commands.download).toHaveBeenCalledOnce();
    expect(commands.undo).toHaveBeenCalledOnce();
    expect(commands.redo).toHaveBeenCalledOnce();
    updateHistoryButtons(native.undoButton, native.redoButton, false, true);
    expect(elements.undoButton.disabled).toBe(true);
    expect(elements.redoButton.disabled).toBe(false);
    release();
    for (const key of ['newButton', 'openButton', 'exportButton', 'undoButton', 'redoButton'] as const)
      expect(elements[key].onclick).toBeNull();
    expect(elements.fileInput.onchange).toBeNull();
  });
});
