import type { SelectionDetails, SelectionOption } from '../../kinetic/selection-model.ts';
import { SelectedPartCard } from './SelectedPartCard.tsx';
import type { SelectionContext, SelectionContextAction } from '../../kinetic/selection-context-model.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { selectionPanelCopy } from './selection-panel-copy.ts';

type Props = {
  options: SelectionOption[];
  selected: string;
  details: SelectionDetails | null;
  onSelect: (id: string) => void;
  context?: SelectionContext | null;
  onContextAction?: (action: SelectionContextAction) => void;
};

export function SelectionPanel({ options, selected, details, onSelect, context, onContextAction }: Props) {
  const t = selectionPanelCopy();
  return (
    <>
      <label class="picker-label" htmlFor="part-picker" lang={t.lang}>
        {t.pick}
      </label>
      <select id="part-picker" aria-label={t.pick} value={selected} onChange={(e) => onSelect(e.currentTarget.value)}>
        <option value="">{t.choose}</option>
        {options.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
      {details && context && onContextAction ? (
        <SelectedPartCard model={context} details={details} onAction={onContextAction} />
      ) : (
        <p id="selection" lang={t.lang}>
          {details ? (details.locked ? fill(t.locked, { name: details.name }) : details.name) : t.none}
        </p>
      )}
    </>
  );
}
