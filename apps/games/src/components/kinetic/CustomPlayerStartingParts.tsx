import { PARTS, type Part } from '../../shared/machine.ts';
import { customPlayerCopy } from './custom-player-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

export function CustomPlayerStartingParts({ parts }: { parts: readonly Part[] }) {
  const t = customPlayerCopy();
  return (
    <details>
      <summary>{t.locked}</summary>
      <ul>
        {parts.map((part) => (
          <li key={part.id}>{fill(t.partAt, { part: PARTS[part.kind].name, x: part.x, y: part.y })}</li>
        ))}
      </ul>
    </details>
  );
}
