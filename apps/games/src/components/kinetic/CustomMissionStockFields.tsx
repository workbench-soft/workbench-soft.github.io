import { useState } from 'preact/hooks';
import { PARTS, type Kind } from '../../shared/machine.ts';
import type { PartSpec } from '../../shared/machine-materials.ts';
import type { CustomStock } from '../../shared/machine-custom-stock.ts';
import { partName } from '../../kinetic/part-name.ts';
import { customAuthoringCopy } from '../../kinetic/custom-authoring-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = { stock: CustomStock; onChange: (stock: CustomStock) => void };
const allKinds = (Object.keys(PARTS) as Kind[]).filter((kind) => !(PARTS[kind] as PartSpec).drawn);

export function CustomMissionStockFields({ stock, onChange }: Props) {
  const [selected, setSelected] = useState<Kind | ''>('');
  const t = customAuthoringCopy();
  const kinds = allKinds.toSorted((a, b) => partName(a).localeCompare(partName(b), t.lang));
  const included = kinds.filter((kind) => Object.hasOwn(stock.inventory, kind));
  function remove(kind: Kind) {
    const inventory = { ...stock.inventory };
    delete inventory[kind];
    onChange({ ...stock, inventory });
  }
  return (
    <>
      {included.map((kind) => (
        <div key={kind}>
          <label>
            {fill(t.stockOf, { part: partName(kind) })}
            <input
              type="number"
              name={'stock-' + kind}
              min={1}
              max={stock.budget}
              step={1}
              value={Number.isFinite(stock.inventory[kind]) ? stock.inventory[kind] : ''}
              onInput={(event) =>
                onChange({ ...stock, inventory: { ...stock.inventory, [kind]: event.currentTarget.valueAsNumber } })
              }
            />
          </label>
          <button type="button" onClick={() => remove(kind)} aria-label={fill(t.removeFrom, { part: partName(kind) })}>
            {t.remove}
          </button>
        </div>
      ))}
      <label>
        {t.addType}
        <select value={selected} onChange={(event) => setSelected(event.currentTarget.value as Kind | '')}>
          <option value="">{t.chooseType}</option>
          {kinds
            .filter((kind) => !Object.hasOwn(stock.inventory, kind))
            .map((kind) => (
              <option key={kind} value={kind}>
                {partName(kind)}
              </option>
            ))}
        </select>
      </label>
      <button
        type="button"
        disabled={!selected || Object.hasOwn(stock.inventory, selected)}
        onClick={() => {
          if (!selected || Object.hasOwn(stock.inventory, selected)) return;
          onChange({ ...stock, inventory: { ...stock.inventory, [selected]: 1 } });
          setSelected('');
        }}
      >
        {t.add}
      </button>
    </>
  );
}
