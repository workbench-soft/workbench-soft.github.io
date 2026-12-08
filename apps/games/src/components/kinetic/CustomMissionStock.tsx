import { LIMIT, type Blueprint } from '../../shared/machine.ts';
import type { CustomDraftOptions } from '../../shared/machine-custom-draft.ts';
import { derivedCustomStock, type CustomStock } from '../../shared/machine-custom-stock.ts';
import { CustomMissionStockFields } from './CustomMissionStockFields.tsx';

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
  return (
    <fieldset>
      <legend>Part budget and inventory</legend>
      <label>
        <input
          type="checkbox"
          checked={stock !== undefined}
          onChange={(event) => onChange(event.currentTarget.checked ? derived : undefined)}
        />
        Customize available part stock
      </label>
      <p>Reference uses {reference.length} parts. By default, players receive exactly those parts.</p>
      {stock && (
        <>
          <p>Offer alternative types, but set a total placement budget. The reference must fit both limits.</p>
          <label>
            Total part budget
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
          <p>
            Available stock: at most {LIMIT} parts across all types, with up to {maxBudget} placed.
          </p>
          <CustomMissionStockFields stock={stock} onChange={onChange} />
        </>
      )}
    </fieldset>
  );
}
