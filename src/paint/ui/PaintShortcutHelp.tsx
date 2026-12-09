export function PaintShortcutHelp() {
  return (
    <>
      <button
        id="shortcutHelpButton"
        type="button"
        aria-label="Keyboard shortcuts"
        title="Keyboard shortcuts"
        aria-controls="shortcutHelpPanel"
        aria-expanded="false"
        aria-haspopup="dialog"
        popoverTarget="shortcutHelpPanel"
      >
        ?
      </button>
      <section
        id="shortcutHelpPanel"
        popover="auto"
        role="dialog"
        aria-modal="false"
        aria-labelledby="shortcutHelpTitle"
      >
        <div className="shortcut-help-heading">
          <h2 id="shortcutHelpTitle">Keyboard shortcuts</h2>
          <button
            type="button"
            aria-label="Close keyboard shortcuts"
            popoverTarget="shortcutHelpPanel"
            popoverTargetAction="hide"
            autoFocus
          >
            ×
          </button>
        </div>
        <p id="canvasHelp" className="guide">
          Focus the canvas or tool buttons to use letter shortcuts. Escape cancels a gesture or clears selection.
        </p>
        <div id="shortcutHelpList" />
        <h3>Current tool modifiers</h3>
        <div id="modifierHints" role="group" aria-label="Keyboard modifiers" />
      </section>
    </>
  );
}
