import { useState } from 'preact/hooks';
import { PARTS, type Part } from '../../shared/machine.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import type { ReferenceWire } from '../../shared/machine-puzzle-builder.ts';
import { playerDesign } from '../../shared/machine-custom-player-attempt.ts';
import { CONNECTION_KINDS, connectionUse, levelConnections } from '../../shared/machine-custom-connections.ts';
import { connectionCopy } from '../../kinetic/custom-connection-copy.ts';

type Props = {
  challenge: PlayerChallenge;
  placed: readonly Part[];
  wires: readonly ReferenceWire[];
  onChange: (wires: ReferenceWire[]) => boolean;
};

const usedLinks = (challenge: PlayerChallenge, placed: readonly Part[], wires: readonly ReferenceWire[]) => {
  try {
    return connectionUse(playerDesign(challenge, placed, wires).links);
  } catch {
    return {};
  }
};

// Shown only when the author set a connection budget; the shared rules pick each connection type.
export function CustomPlayerConnections({ challenge, placed, wires, onChange }: Props) {
  const [ends, setEnds] = useState<[string, string]>(['', '']);
  const budget = levelConnections(challenge.level);
  const kinds = CONNECTION_KINDS.filter((kind) => budget[kind]);
  if (!kinds.length) return null;
  const text = connectionCopy();
  const used = usedLinks(challenge, placed, wires);
  const parts = [...challenge.level.parts, ...placed];
  const name = (id: string) => {
    const part = parts.find((item) => item.id === id);
    return part ? PARTS[part.kind].name + ' (' + id + ')' : id;
  };
  const end = (index: 0 | 1) => (
    <label>
      {index ? text.second : text.first}
      <select
        value={ends[index]}
        onChange={(event) => {
          const value = event.currentTarget.value;
          setEnds((prev) => (index ? [prev[0], value] : [value, prev[1]]));
        }}
      >
        <option value="">{text.choose}</option>
        {parts.map((part) => (
          <option key={part.id} value={part.id}>
            {name(part.id)}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <fieldset class="custom-player-connections" lang={text.lang}>
      <legend>{text.legend}</legend>
      <ul>
        {kinds.map((kind) => (
          <li key={kind}>{text.format('used', { kind: text[kind], used: used[kind] ?? 0, budget: budget[kind]! })}</li>
        ))}
      </ul>
      {!wires.length && <p>{text.none}</p>}
      <ol>
        {wires.map((wire, index) => (
          <li key={wire.join(' ')}>
            {text.format('item', { n: index + 1, from: name(wire[0]), to: name(wire[1]) })}{' '}
            <button type="button" onClick={() => onChange(wires.filter((_, other) => other !== index))}>
              {text.format('remove', { n: index + 1 })}
            </button>
          </li>
        ))}
      </ol>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (onChange([...wires, [ends[0], ends[1]]])) setEnds(['', '']);
        }}
      >
        {end(0)}
        {end(1)}
        <button type="submit" disabled={!ends[0] || !ends[1] || ends[0] === ends[1]}>
          {text.connect}
        </button>
      </form>
    </fieldset>
  );
}
