import { LIMIT, type Blueprint } from '../../shared/machine.ts';
import type { CustomDraftOptions } from '../../shared/machine-custom-draft.ts';
import { derivedCustomStock, type CustomStock } from '../../shared/machine-custom-stock.ts';
import { CustomMissionStockFields } from './CustomMissionStockFields.tsx';
import { customAuthoringCopy } from '../../kinetic/custom-authoring-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = {
  design: Blueprint;
  options: CustomDraftOptions;
  onChange: (stock: CustomStock | undefined) => void;
};

export function CustomMissionStock({ design, options, onChange }: Props) {
  const locked = new Set([...options.lockedIds, options.targetId]);
  const reference = design.parts.filter((part) => !locked.has(part.id));
  const derived = derivedCustomStock(reference);
  const stock = options.stock;
  const maxBudget = LIMIT - (design.parts.length - reference.length);
  const t = customAuthoringCopy();
  return (
    <fieldset lang={t.lang}>
      <legend>{t.stockLegend}</legend>
      <label>
        <input
          type="checkbox"
          checked={stock !== undefined}
          onChange={(event) => onChange(event.currentTarget.checked ? derived : undefined)}
        />
        {t.stockToggle}
      </label>
      <p>{t.count(t.reference, reference.length)}</p>
      {stock && (
        <>
          <p>{t.stockHelp}</p>
          <label>
            {t.budget}
            <input
              name="custom-part-budget"
              type="number"
              min={1}
              max={maxBudget}
              step={1}
              required
              value={Number.isFinite(stock.budget) ? stock.budget : ''}
              onInput={(event) => onChange({ ...stock, budget: event.currentTarget.valueAsNumber })}
            />
          </label>
          <p>{fill(t.available, { limit: LIMIT, n: maxBudget })}</p>
          <CustomMissionStockFields stock={stock} onChange={onChange} />
        </>
      )}
    </fieldset>
  );
}
