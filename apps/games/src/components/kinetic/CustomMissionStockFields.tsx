import { useState } from 'preact/hooks';
import { PARTS, type Kind } from '../../shared/machine.ts';
import type { CustomStock } from '../../shared/machine-custom-stock.ts';

type Props = { stock: CustomStock; onChange: (stock: CustomStock) => void };
const kinds = (Object.keys(PARTS) as Kind[]).toSorted((a, b) => PARTS[a].name.localeCompare(PARTS[b].name));

export function CustomMissionStockFields({ stock, onChange }: Props) {
  const [selected, setSelected] = useState<Kind | ''>('');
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
            {PARTS[kind].name} stock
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
          <button type="button" onClick={() => remove(kind)} aria-label={'Remove ' + PARTS[kind].name + ' from stock'}>
            Remove
          </button>
        </div>
      ))}
      <label>
        Add available part type
        <select value={selected} onChange={(event) => setSelected(event.currentTarget.value as Kind | '')}>
          <option value="">Choose a part type</option>
          {kinds
            .filter((kind) => !Object.hasOwn(stock.inventory, kind))
            .map((kind) => (
              <option key={kind} value={kind}>
                {PARTS[kind].name}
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
        Add to stock
      </button>
    </>
  );
}
