import { PARTS, type Part } from '../../shared/machine.ts';

type Props = { placed: readonly Part[]; onEdit: (part: Part) => void; onRemove: (part: Part) => void };
export function CustomPlayerPartList({ placed, onEdit, onRemove }: Props) {
  return (
    <ul>
      {placed.map((part) => (
        <li key={part.id}>
          {PARTS[part.kind].name} at ({part.x}, {part.y})
          <button
            type="button"
            aria-label={'Edit ' + PARTS[part.kind].name + ' ' + part.id}
            onClick={() => onEdit(part)}
          >
            Edit
          </button>
          <button
            type="button"
            aria-label={'Remove ' + PARTS[part.kind].name + ' ' + part.id}
            onClick={() => onRemove(part)}
          >
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}
