import { PaintLayers } from './PaintLayers';
import { PaintToolProperties } from './PaintToolProperties';
import { PaintAlignmentSelection } from './PaintAlignmentSelection';

export function PaintProperties() {
  return (
    <aside className="options" aria-label="Tool options" data-paint-shell="properties">
      <PaintLayers />
      <div className="eyebrow section-label">Instrument</div>
      <h2 id="toolName">Brush</h2>
      <p id="toolGuide" className="guide" />
      <div id="modifierHints" role="group" aria-label="Keyboard modifiers" />
      <details>
        <summary>Keyboard shortcuts</summary>
        <p id="canvasHelp" className="guide">
          Focus the canvas or tool buttons to use letter shortcuts. Arrow keys pan when the canvas is focused. Space +
          drag pans; Ctrl/Command + wheel zooms. Escape cancels a gesture or clears selection.
        </p>
        <p className="guide">
          Ctrl/Command + Z: Undo · Ctrl/Command + Shift + Z: Redo · Ctrl/Command + A: Select all · Ctrl/Command + D:
          Deselect · Ctrl/Command + S: Export · Delete: Delete selection.
        </p>
      </details>
      <div id="cloneState" hidden role="status" />
      <div className="eyebrow section-label">Properties</div>
      <PaintToolProperties />
      <PaintAlignmentSelection />
    </aside>
  );
}
