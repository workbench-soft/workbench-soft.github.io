import type { Lang } from '../langs.ts';
import type { Level } from '../machine-level-types.ts';
import type { Part } from '../machine.ts';
import type { ChapterId, CuratedMetadata, CuratedMission } from '../machine-curated-types.ts';
import type { WalledLine } from './text-types.ts';

type Terrain = Pick<
  Level,
  'space' | 'terrain' | 'tunnels' | 'zones' | 'sockets' | 'buildOnlyInZones' | 'mustUseAll' | 'adjustable'
>;
export type Recipe = Terrain & { parts: Part[]; goals: Level['goals']; solution: Part[] };
export type Meta = Omit<CuratedMetadata, 'chapter' | 'hints'>;

// A chapter 11 mission. The English copy names the level; hints come from
// the 9-language copy, the last one with the reference placement.
export const walled = (meta: Meta, text: Record<Lang, WalledLine>, final: string, recipe: Recipe) =>
  chapterMission(11, meta, text, final, recipe);

export function chapterMission(
  chapter: ChapterId,
  meta: Meta,
  text: Record<Lang, WalledLine>,
  final: string,
  recipe: Recipe,
): CuratedMission {
  const { parts, goals, solution, ...terrain } = recipe;
  const [title, description, concept, direction] = text.en;
  const placed = solution.filter((part) => !part.id.startsWith('challenge-'));
  const inventory: NonNullable<Level['inventory']> = {};
  for (const part of placed) inventory[part.kind] = (inventory[part.kind] ?? 0) + 1;
  return {
    metadata: { ...meta, chapter, hints: [concept, direction, final] },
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
