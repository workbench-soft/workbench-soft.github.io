import { AUTHORED, authoredId } from './machine-authored.ts';
import type { CuratedMission } from './machine-curated-types.ts';

const SUFFIX = ' — exact route';
// Its goal already counts two different ramps by part ID and has no placement
// zone on purpose (03-campaign.md, C02). The zoned copy would refuse good designs.
const KEPT = new Set(['Continuous downhill handoff']);
const byTitle = new Map(AUTHORED.map((puzzle) => [puzzle.level.title, puzzle]));

/** The campaign lists the revision that names each part by ID; the replaced mission keeps its ID and rules. */
export function currentRevision(puzzle: CuratedMission): CuratedMission & { replaces?: number } {
  const { title } = puzzle.level;
  const exact = KEPT.has(title) ? undefined : byTitle.get(title + SUFFIX);
  if (!exact) return puzzle;
  const replaces = authoredId(AUTHORED.findIndex(({ level }) => level === puzzle.level));
  return { ...exact, metadata: puzzle.metadata, replaces };
}

export const campaignTitle = (title: string) => (title.endsWith(SUFFIX) ? title.slice(0, -SUFFIX.length) : title);
