import type { Lang } from '../langs.ts';
import type { Level } from '../machine-level-types.ts';
import type { Part } from '../machine.ts';
import type { CuratedMetadata, CuratedMission } from '../machine-curated-types.ts';
import type { WalledLine } from './text-types.ts';

type Terrain = Pick<
  Level,
  'terrain' | 'tunnels' | 'zones' | 'sockets' | 'buildOnlyInZones' | 'mustUseAll' | 'adjustable'
>;
type Recipe = Terrain & { parts: Part[]; goals: Level['goals']; solution: Part[] };
type Meta = Omit<CuratedMetadata, 'chapter' | 'hints'>;

// A chapter 11 mission. The English copy names the level; hints come from
// the 9-language copy, the last one with the reference placement.
export function walled(meta: Meta, text: Record<Lang, WalledLine>, final: string, recipe: Recipe): CuratedMission {
  const { parts, goals, solution, ...terrain } = recipe;
  const [title, description, concept, direction] = text.en;
  const placed = solution.filter((part) => !part.id.startsWith('challenge-'));
  const inventory: NonNullable<Level['inventory']> = {};
  for (const part of placed) inventory[part.kind] = (inventory[part.kind] ?? 0) + 1;
  return {
    metadata: { ...meta, chapter: 11, hints: [concept, direction, final] },
    level: {
      title,
      description,
      hint: concept,
      difficulty: meta.difficulty,
      parts,
      goals,
      budget: placed.length,
      inventory,
      terrainVersion: 1,
      ...terrain,
    },
    solution,
  };
}
