import { PaintLayers } from './PaintLayers';
import { PaintToolProperties } from './PaintToolProperties';
import { PaintAlignmentSelection } from './PaintAlignmentSelection';
import type { PropertyPanelControls, PropertyPresentationState } from './property-panel-types';

export function PaintPropertyContents({
  controls,
  presentation,
}: {
  controls?: PropertyPanelControls;
  presentation?: PropertyPresentationState;
}) {
  return (
    <>
      <div className="eyebrow section-label">Instrument</div>
      <h2 id="toolName">{presentation?.name ?? 'Brush'}</h2>
      <p id="toolGuide" className="guide">
        {presentation?.guide ?? ''}
      </p>
      <div id="modifierHints" role="group" aria-label="Keyboard modifiers">
        {presentation?.hints.map(([modifier, key, label]) => (
          <span
            key={modifier + key + label}
            data-modifier={modifier}
            data-active={String(presentation.modifiers[modifier])}
          >
            <kbd>{key}</kbd>
            {label}
          </span>
        ))}
      </div>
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
      <div id="cloneState" hidden={presentation?.tool !== 'clone'} role="status">
        {presentation?.cloneMessage}
      </div>
      <div className="eyebrow section-label">Properties</div>
      <PaintToolProperties controls={controls} />
      <PaintAlignmentSelection controls={controls} />
    </>
  );
}

export function PaintProperties() {
  return (
    <aside className="options" aria-label="Tool options" data-paint-shell="properties">
      <PaintLayers />
      <div data-paint-property-panel="" style={{ display: 'contents' }}>
        <PaintPropertyContents />
      </div>
    </aside>
  );
}
