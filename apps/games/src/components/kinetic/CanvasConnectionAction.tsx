import type { CanvasConnectionModel } from '../../kinetic/canvas-connection-model.ts';

export type CanvasConnectionProps = { canvas: CanvasConnectionModel; onCanvas: () => void };

export function CanvasConnectionAction({ canvas, onCanvas }: CanvasConnectionProps) {
  return (
    <div class="canvas-connection" hidden={!canvas.visible} lang="en">
      <button
        id="connection-on-board"
        type="button"
        aria-disabled={!!canvas.reason || undefined}
        aria-describedby="connection-on-board-help"
        onClick={onCanvas}
      >
        {canvas.started ? 'Choose destination on mechanism' : 'Connect on mechanism'}
      </button>
      <p id="connection-on-board-help">
        {canvas.reason || 'Choose a matching part on the workbench, or use the exact port picker below.'}
      </p>
    </div>
  );
}
