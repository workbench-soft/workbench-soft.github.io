import { PARTS, type Part } from '../../shared/machine.ts';
import { customPlayerCopy } from './custom-player-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = { placed: readonly Part[]; onEdit: (part: Part) => void; onRemove: (part: Part) => void };
export function CustomPlayerPartList({ placed, onEdit, onRemove }: Props) {
  const t = customPlayerCopy();
  return (
    <ul>
      {placed.map((part) => (
        <li key={part.id}>
          {fill(t.partAt, { part: PARTS[part.kind].name, x: part.x, y: part.y })}
          <button
            type="button"
            aria-label={fill(t.editPart, { part: PARTS[part.kind].name, id: part.id })}
            onClick={() => onEdit(part)}
          >
            {t.edit}
          </button>
          <button
            type="button"
            aria-label={fill(t.removePart, { part: PARTS[part.kind].name, id: part.id })}
            onClick={() => onRemove(part)}
          >
            {t.remove}
          </button>
        </li>
      ))}
    </ul>
  );
}
