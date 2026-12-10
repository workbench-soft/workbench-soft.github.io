import type { HistoryAction, HistoryModel } from '../../kinetic/history-model.ts';
import { historyCopy } from './history-copy.ts';

type Props = { model: HistoryModel; onAction: (action: HistoryAction) => void; detailed?: boolean };

export function HistoryButtons({ model, onAction, detailed = false }: Props) {
  const copy = historyCopy();
  return (
    <fieldset class="history-buttons" aria-label={copy.label}>
      {(['undo', 'redo'] as const).map((action) => (
        <button
          key={action}
          id={(detailed ? 'inspector-' : '') + 'history-' + action}
          type="button"
          disabled={!model[action].enabled && !model.pending}
          aria-disabled={!model[action].enabled || undefined}
          aria-label={model[action].label}
          aria-describedby={'history-' + action + '-reason'}
          aria-keyshortcuts={action === 'undo' ? 'Control+z Meta+z' : 'Control+Shift+z Meta+Shift+z Control+y'}
          title={model[action].reason}
          onClick={() => onAction(action)}
        >
          {copy[action]}
        </button>
      ))}
    </fieldset>
  );
}
