import { LIMIT, type Blueprint } from '../../shared/machine.ts';
import type { CustomDraftOptions } from '../../shared/machine-custom-draft.ts';
import { CONNECTION_KINDS, connectionUse, type CustomConnections } from '../../shared/machine-custom-connections.ts';
import { connectionCopy } from '../../kinetic/custom-connection-copy.ts';

type Props = {
  design: Blueprint;
  options: CustomDraftOptions;
  onChange: (connections: CustomConnections | undefined) => void;
};

// By default each budget equals what the reference uses; the author may only raise it.
export function CustomMissionConnectionBudget({ design, options, onChange }: Props) {
  const text = connectionCopy();
  const used = connectionUse(design.links);
  const budget = options.connections;
  return (
    <fieldset lang={text.lang}>
      <legend>{text.budgetLegend}</legend>
      <p>{text.format('budgetHelp', { count: design.links.length })}</p>
      <label>
        <input
          type="checkbox"
          checked={budget !== undefined}
          onChange={(event) => onChange(event.currentTarget.checked ? used : undefined)}
        />
        {text.customize}
      </label>
      {budget &&
        CONNECTION_KINDS.map((kind) => (
          <label key={kind}>
            {text.format('kindBudget', { kind: text[kind] })}
            <input
              name={'custom-connections-' + kind}
              type="number"
              min={used[kind] ?? 0}
              max={LIMIT}
              step={1}
              required
              value={Number.isFinite(budget[kind] ?? 0) ? (budget[kind] ?? 0) : ''}
              onInput={(event) => onChange({ ...budget, [kind]: event.currentTarget.valueAsNumber })}
            />
          </label>
        ))}
    </fieldset>
  );
}
