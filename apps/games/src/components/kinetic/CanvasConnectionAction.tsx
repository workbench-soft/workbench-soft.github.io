import type { CanvasConnectionModel } from '../../kinetic/canvas-connection-model.ts';
import { selectionTextCopy } from './selection-text-copy.ts';

export type CanvasConnectionProps = { canvas: CanvasConnectionModel; onCanvas: () => void };

export function CanvasConnectionAction({ canvas, onCanvas }: CanvasConnectionProps) {
  const t = selectionTextCopy();
  return (
    <div class="canvas-connection" hidden={!canvas.visible} lang={t.lang}>
      <button
        id="connection-on-board"
        type="button"
        aria-disabled={!!canvas.reason || undefined}
        aria-describedby="connection-on-board-help"
        onClick={onCanvas}
      >
        {canvas.started ? t.chooseDestination : t.connect}
      </button>
      <p id="connection-on-board-help">{canvas.reason || t.connectHelp}</p>
    </div>
  );
}
