import type { HistoryAction, HistoryModel } from '../../kinetic/history-model.ts';

type Props = { model: HistoryModel; onAction: (action: HistoryAction) => void; detailed?: boolean };

export function HistoryButtons({ model, onAction, detailed = false }: Props) {
  return (
    <fieldset class="history-buttons" aria-label="Edit history">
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
          {action === 'undo' ? 'Undo' : 'Redo'}
        </button>
      ))}
    </fieldset>
  );
}
