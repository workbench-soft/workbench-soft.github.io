import { editToolsCopy } from './edit-tools-copy.ts';
import { selectionPanelCopy } from './selection-panel-copy.ts';
import { partsPanelCopy } from './parts-panel-copy.ts';
import type { ContextToolAction, ContextToolModel } from '../../kinetic/context-tool-model.ts';

type Props = {
  model: ContextToolModel;
  position: { left: number; top: number; cols: number } | null;
  suppressed?: boolean;
  onAction: (action: ContextToolAction) => void;
};

const icons: Record<ContextToolAction, string> = {
  'rotate-left': 'M3 12a9 9 0 1 1 3 6.7M3 5v7h7',
  'rotate-right': 'M21 12a9 9 0 1 0-3 6.7M21 5v7h-7',
  delete: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7M14 10v7',
  properties: 'M4 7h7m4 0h5M4 17h3m4 0h9M11 4v6M15 7v0M7 14v6M11 17v0',
  close: 'm6 6 12 12M18 6 6 18',
};

export function ContextPartTools({ model, position, suppressed, onAction }: Props) {
  const t = selectionPanelCopy();
  const e = editToolsCopy();
  const p = partsPanelCopy();
  const actions: { id: ContextToolAction; label: string; enabled: boolean }[] = [
    ...(model.showRotate
      ? [
          { id: 'rotate-left' as const, label: e.rotateLeft, enabled: model.rotate },
          { id: 'rotate-right' as const, label: e.rotateRight, enabled: model.rotate },
        ]
      : []),
    { id: 'delete', label: t.deleteAll, enabled: model.delete },
    { id: 'properties', label: p.inspector, enabled: true },
    { id: 'close', label: p.close, enabled: true },
  ];
  return (
    <fieldset
      id="context-part-tools"
      aria-label={t.tools}
      aria-hidden={suppressed || undefined}
      data-docked={!position || undefined}
      data-suppressed={suppressed || undefined}
      lang={t.lang}
      style={{
        left: position ? position.left + 'px' : undefined,
        top: position ? position.top + 'px' : undefined,
        gridTemplateColumns:
          'repeat(' + (position?.cols ?? actions.length) + ', var(--wbs-component-button-android-minimum))',
      }}
    >
      {actions.map(({ id, label, enabled }) => (
        <button
          key={id}
          id={'part-context-' + id}
          class={id === 'delete' ? 'context-danger' : undefined}
          aria-label={label}
          title={label}
          aria-disabled={!enabled || suppressed || undefined}
          tabIndex={suppressed ? -1 : undefined}
          type="button"
          onClick={() => enabled && !suppressed && onAction(id)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d={icons[id]} />
          </svg>
        </button>
      ))}
    </fieldset>
  );
}
