import type { SelectionDetails } from '../../kinetic/selection-model.ts';
import type { SelectionContext, SelectionContextAction } from '../../kinetic/selection-context-model.ts';
import { PartIcon } from './PartIcon.tsx';
import { fill } from '../../kinetic/i18n/define.ts';
import { countText } from './count-text.ts';
import { selectionPanelCopy } from './selection-panel-copy.ts';

type Props = {
  model: SelectionContext;
  details: SelectionDetails;
  onAction: (action: SelectionContextAction) => void;
};

export function SelectedPartCard({ model, details, onAction }: Props) {
  const t = selectionPanelCopy();
  return (
    <section id="selected-part-card" class="selected-part-card" aria-label={t.tools} lang={t.lang}>
      <div class="selected-part-heading">
        <PartIcon kind={model.kind} />
        <div>
          <p id="selection">{details.locked ? fill(t.locked, { name: details.name }) : details.name}</p>
          <p>{model.count > 1 ? countText(t.lang, model.count, t.selected) : details.size}</p>
          {model.count === 1 && <p>{countText(t.lang, model.links, t.links)}</p>}
        </div>
      </div>
      <div class="selected-part-actions">
        <button id="context-fit" type="button" onClick={() => onAction('fit')}>
          {model.count > 1 ? t.showSelection : t.show}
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
