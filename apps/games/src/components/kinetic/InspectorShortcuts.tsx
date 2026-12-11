export function InspectorShortcuts() {
  return (
    <>
      <div id="shortcut-settings"></div>
      <p class="keys" id="keyboard-help">
        Focus the canvas to use shortcuts.
        <br />
        <kbd>V</kbd> Select <kbd>H</kbd> Pan
        <br />
        Hold <kbd>Space</kbd> to swap Pan and Select. Drag with <kbd>Alt</kbd> (<kbd>Option</kbd> on Mac) or the middle
        mouse button to rotate the 3D view.
        <br />
        <kbd>R</kbd> Rotate preview or selection (Shift: reverse) <kbd>Del</kbd> Delete
        <br />
        Tap <kbd>Space</kbd> to run or pause
        <br />
        <kbd>Ctrl/Cmd+Z</kbd> Undo <kbd>Ctrl/Cmd+Shift+Z</kbd> Redo
        <br />
        <kbd>Ctrl+Y</kbd> Redo
        <br />
        <kbd>Ctrl/Cmd+C</kbd> Copy <kbd>Ctrl/Cmd+V</kbd> Paste
        <br />
        <kbd>Ctrl/Cmd+D</kbd> Duplicate selection
        <br />
        <kbd>Enter</kbd> Place at visible centre <kbd>Esc</kbd> Cancel placement
        <br />
        <kbd>↑</kbd> / <kbd>↓</kbd> / <kbd>←</kbd> / <kbd>→</kbd> Move selection (Shift: 1 px)
        <br />
        In Pan mode, arrow keys move the view (Shift: fine movement).
      </p>
    </>
  );
}
