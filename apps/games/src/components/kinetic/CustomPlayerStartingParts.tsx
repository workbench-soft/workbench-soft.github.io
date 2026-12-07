import { PARTS, type Part } from '../../shared/machine.ts';

export function CustomPlayerStartingParts({ parts }: { parts: readonly Part[] }) {
  return (
    <details>
      <summary>Locked starting parts</summary>
      <ul>
        {parts.map((part) => (
          <li key={part.id}>
            {PARTS[part.kind].name} at ({part.x}, {part.y})
          </li>
        ))}
      </ul>
    </details>
  );
}
