import type { FileCommandPort } from '../ui/file-toolbar-types';

type FileCommands = Pick<FileCommandPort['commands'], 'newImage' | 'openFile' | 'download' | 'undo' | 'redo'>;
type FileElements = {
  newButton: HTMLButtonElement;
  openButton: HTMLButtonElement;
  fileInput: HTMLInputElement;
  exportButton: HTMLButtonElement;
  undoButton: HTMLButtonElement;
  redoButton: HTMLButtonElement;
};

// The native toolbar consumes the same commands without owning the document lifecycle.
export function bindFileCommands(elements: FileElements, commands: FileCommands) {
  const { newButton, openButton, fileInput, exportButton, undoButton, redoButton } = elements;
  newButton.onclick = () => commands.newImage();
  openButton.onclick = () => fileInput.click();
  fileInput.onchange = () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (file) commands.openFile(file);
  };
  exportButton.onclick = () => commands.download();
  undoButton.onclick = () => commands.undo();
  redoButton.onclick = () => commands.redo();
  return () => {
    newButton.onclick = null;
    openButton.onclick = null;
    fileInput.onchange = null;
    exportButton.onclick = null;
    undoButton.onclick = null;
    redoButton.onclick = null;
  };
}

export function updateHistoryButtons(
  undoButton: HTMLButtonElement,
  redoButton: HTMLButtonElement,
  canUndo: boolean,
  canRedo: boolean,
) {
  undoButton.disabled = !canUndo;
  redoButton.disabled = !canRedo;
}
