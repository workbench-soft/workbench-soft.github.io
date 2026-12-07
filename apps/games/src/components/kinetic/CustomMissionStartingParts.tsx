import { PARTS, type Blueprint } from '../../shared/machine.ts';

type Props = {
  design: Blueprint;
  target: string;
  locked: readonly string[];
  disabled: boolean;
  onTarget: (id: string) => void;
  onLocked: (ids: string[]) => void;
};

export function CustomMissionStartingParts(p: Props) {
  const payloads = p.design.parts.filter((part) => !PARTS[part.kind].fixed && PARTS[part.kind].category === 'Payload');
  return (
    <>
      <label>
        Delivery payload
        <select value={p.target} disabled={p.disabled} onChange={(event) => p.onTarget(event.currentTarget.value)}>
          <option value="">Choose a payload</option>
          {payloads.map((part) => (
            <option key={part.id} value={part.id}>
              {PARTS[part.kind].name} ({Math.round(part.x)}, {Math.round(part.y)})
            </option>
          ))}
        </select>
      </label>
      <fieldset disabled={p.disabled}>
        <legend>Locked starting parts (the delivery payload is always locked)</legend>
        {p.design.parts.map((part) => (
          <label key={part.id} style={{ display: 'block' }}>
            <input
              type="checkbox"
              checked={part.id === p.target || p.locked.includes(part.id)}
              disabled={part.id === p.target}
              onChange={(event) =>
                p.onLocked(
                  event.currentTarget.checked ? [...p.locked, part.id] : p.locked.filter((id) => id !== part.id),
                )
              }
            />
            {PARTS[part.kind].name} ({Math.round(part.x)}, {Math.round(part.y)})
          </label>
        ))}
      </fieldset>
    </>
  );
}
