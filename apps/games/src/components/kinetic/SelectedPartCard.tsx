import type { SelectionDetails } from '../../kinetic/selection-model.ts';
import type { SelectionContext, SelectionContextAction } from '../../kinetic/selection-context-model.ts';
import { PartIcon } from './PartIcon.tsx';

type Props = {
  model: SelectionContext;
  details: SelectionDetails;
  onAction: (action: SelectionContextAction) => void;
};

export function SelectedPartCard({ model, details, onAction }: Props) {
  return (
    <section id="selected-part-card" class="selected-part-card" aria-label="Selected part tools" lang="en">
      <div class="selected-part-heading">
        <PartIcon kind={model.kind} />
        <div>
          <p id="selection">{details.name + (details.locked ? ' (locked)' : '')}</p>
          <p>{model.count > 1 ? model.count + ' parts selected' : details.size}</p>
          {model.count === 1 && (
            <p>
              {model.links} {model.links === 1 ? 'attached link' : 'attached links'}
            </p>
          )}
        </div>
      </div>
      <div class="selected-part-actions">
        <button id="context-fit" type="button" onClick={() => onAction('fit')}>
          {model.count > 1 ? 'Show selection on mechanism' : 'Show on mechanism'}
        </button>
        {model.connectionLabel && (
          <button id="context-connections" type="button" onClick={() => onAction('connections')}>
            {model.connectionLabel}
          </button>
        )}
        {model.settingsLabel && (
          <button id="context-settings" type="button" onClick={() => onAction('settings')}>
            {model.settingsLabel}
          </button>
        )}
      </div>
    </section>
  );
}
