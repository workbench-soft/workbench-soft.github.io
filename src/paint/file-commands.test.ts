import { describe, expect, it, vi } from 'vitest';
import { bindFileCommands, updateHistoryButtons } from '../../public/paint/modules/file-commands.js';

function button() {
  return { onclick: null, disabled: false } as unknown as HTMLButtonElement;
}

describe('Paint file command boundary', () => {
  it('delegates commands, accepts the same file again, and detaches handlers', () => {
    const file = new File(['example'], 'image.png', { type: 'image/png' });
    const click = vi.fn();
    const fileInput = { files: [file], value: 'image.png', onchange: null, click } as unknown as HTMLInputElement;
    const elements = {
      newButton: button(),
      openButton: button(),
      exportButton: button(),
      undoButton: button(),
      redoButton: button(),
      fileInput,
    };
    const commands = {
      newImage: vi.fn(),
      openFile: vi.fn(),
      download: vi.fn(),
      undo: vi.fn(),
      redo: vi.fn(),
    };
    const dispose = bindFileCommands(elements, commands);
    const event = {} as PointerEvent;
    elements.newButton.onclick?.(event);
    elements.openButton.onclick?.(event);
    elements.exportButton.onclick?.(event);
    elements.undoButton.onclick?.(event);
    elements.redoButton.onclick?.(event);
    fileInput.onchange?.(new Event('change'));
    expect(click).toHaveBeenCalledOnce();
    expect(commands.newImage).toHaveBeenCalledOnce();
    expect(commands.openFile).toHaveBeenCalledWith(file);
    expect(fileInput.value).toBe('');
    expect(commands.download).toHaveBeenCalledOnce();
    expect(commands.undo).toHaveBeenCalledOnce();
    expect(commands.redo).toHaveBeenCalledOnce();
    dispose();
    for (const element of [
      elements.newButton,
      elements.openButton,
      elements.exportButton,
      elements.undoButton,
      elements.redoButton,
    ]) {
      expect(element.onclick).toBeNull();
    }
    expect(fileInput.onchange).toBeNull();
  });

  it('reflects independent undo and redo availability', () => {
    const undo = button();
    const redo = button();
    updateHistoryButtons(undo, redo, true, false);
    expect(undo.disabled).toBe(false);
    expect(redo.disabled).toBe(true);
    updateHistoryButtons(undo, redo, false, true);
    expect(undo.disabled).toBe(true);
    expect(redo.disabled).toBe(false);
  });
});
