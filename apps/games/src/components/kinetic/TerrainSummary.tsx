import type { Level } from '../../shared/machine-level-types.ts';
import { terrainSummary } from '../../kinetic/terrain-summary.ts';
import { terrainCopy } from '../../kinetic/terrain-copy.ts';

// The canvas draws walls and niches; this list says the same in words.
export function TerrainSummary({ mission, level }: { mission: Level; level: number }) {
  const lines = terrainSummary(mission, level);
  if (!lines.length) return null;
  return (
    <ul class="terrain-summary" id="terrain-summary" aria-label={terrainCopy().heading}>
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}
