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
          aria-describedby={'history-' + action + '-reason'}
          aria-keyshortcuts={action === 'undo' ? 'Control+z Meta+z' : 'Control+Shift+z Meta+Shift+z Control+y'}
          aria-label={copy[action]}
          title={model[action].reason || copy[action]}
          onClick={() => onAction(action)}
        >
          {detailed ? (
            copy[action]
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              {action === 'undo' ? (
                <path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-2" />
              ) : (
                <path d="m15 14 5-5-5-5m5 5H10a6 6 0 0 0 0 12h2" />
              )}
            </svg>
          )}
        </button>
      ))}
    </fieldset>
  );
}
