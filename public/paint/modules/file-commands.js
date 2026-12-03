/**
 * File and history actions owned by the editor, not by the UI.
 * @typedef {{
 *   newImage: () => unknown,
 *   openFile: (file: File) => unknown,
 *   download: () => unknown,
 *   undo: () => unknown,
 *   redo: () => unknown,
 * }} FileCommands
 */

/**
 * Legacy DOM adapter. A React toolbar can consume the same commands without
 * owning the canvas, local history or project lifecycle.
 * @param {{
 *   newButton: HTMLButtonElement,
 *   openButton: HTMLButtonElement,
 *   fileInput: HTMLInputElement,
 *   exportButton: HTMLButtonElement,
 *   undoButton: HTMLButtonElement,
 *   redoButton: HTMLButtonElement,
 * }} elements
 * @param {FileCommands} commands
 */
export function bindFileCommands(elements, commands) {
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

/**
 * @param {HTMLButtonElement} undoButton
 * @param {HTMLButtonElement} redoButton
 * @param {boolean} canUndo
 * @param {boolean} canRedo
 */
export function updateHistoryButtons(undoButton, redoButton, canUndo, canRedo) {
  undoButton.disabled = !canUndo;
  redoButton.disabled = !canRedo;
}
