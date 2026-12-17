import type { PanelId } from '../../kinetic/panel-model.ts';
import type { PanelController } from '../../kinetic/panel-controller.ts';
import type { PanelActions } from './PanelChrome.tsx';
import { partsPanelCopy } from './parts-panel-copy.ts';

export const panelName = (id: PanelId) => (id === 'library' ? partsPanelCopy().parts : partsPanelCopy().inspector);
type Props = { id: PanelId; model: PanelController['model']; actions?: PanelActions };

export function PanelToggle({ id, model, actions }: Props) {
  const name = panelName(id);
  return (
    <button
      key={id}
      id={'toggle-' + id}
      type="button"
      aria-controls={id + '-panel'}
      aria-expanded={model.visible[id]}
      aria-label={name}
      title={name}
      onClick={() => actions?.toggle(id)}
    >
      {model.compact ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          {id === 'library' ? (
            <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 5v8l9 5 9-5V8m-9 5v8" />
          ) : (
            <path d="M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6" />
          )}
        </svg>
      ) : (
        <>
          {id === 'library' && <span aria-hidden="true">＋ </span>}
          {name}
        </>
      )}
    </button>
  );
}
