// Generated from src/paint/engine/file-commands.ts. Do not edit directly.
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
export function updateHistoryButtons(undoButton, redoButton, canUndo, canRedo) {
  undoButton.disabled = !canUndo;
  redoButton.disabled = !canRedo;
}
