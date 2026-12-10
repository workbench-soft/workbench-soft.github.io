import type { HistoryAction, HistoryModel } from '../../kinetic/history-model.ts';
import { HistoryButtons } from './HistoryButtons.tsx';
import { historyCopy } from './history-copy.ts';

type Props = { model: HistoryModel; onAction: (action: HistoryAction) => void };

export function HistoryDetails({ model, onAction }: Props) {
  return (
    <section class="history-details" aria-labelledby="history-heading">
      <h3 id="history-heading">{historyCopy().heading}</h3>
      <HistoryButtons model={model} onAction={onAction} detailed />
      <output id="history-status" data-undo-count={model.undoCount} data-redo-count={model.redoCount}>
        {model.status}
      </output>
      <p class="history-reasons">
        <span id="history-undo-reason">{model.undo.reason}</span>
        <span id="history-redo-reason">{model.redo.reason}</span>
      </p>
    </section>
  );
}
