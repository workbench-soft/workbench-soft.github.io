import { Maximize, Minus, Plus } from 'lucide-react';

// Initial engine-owned status and viewport controls; the live viewport port mounts into the controls.
export function PaintStatusBar() {
  return (
    <footer data-paint-shell="status">
      <span id="status" role="status">
        Images stay on your device unless you use private Gemini.
      </span>
      <span id="dimensions" />
      <div className="zoom-controls">
        <button id="minus" type="button" aria-label="Zoom out">
          <Minus aria-hidden="true" />
        </button>
        <button id="zoom" type="button" title="Actual size (100%)" aria-label="Actual size">
          100%
        </button>
        <button id="plus" type="button" aria-label="Zoom in">
          <Plus aria-hidden="true" />
        </button>
        <button id="wheelMode" type="button" title="Change wheel navigation mode">
          Wheel: Zoom
        </button>
        <button id="fit" type="button" aria-label="Fit" title="Fit">
          <Maximize aria-hidden="true" />
          <span>Fit</span>
        </button>
      </div>
    </footer>
  );
}
