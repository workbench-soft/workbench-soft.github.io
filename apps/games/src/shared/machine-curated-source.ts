import { AUTHORED, authoredId } from './machine-authored.ts';
import { LEGACY_FOUNDATIONS } from './machine-curated-legacy-foundations.ts';
import { LEGACY_TRANSPORT } from './machine-curated-legacy-transport.ts';
import { LEGACY_DRIVES } from './machine-curated-legacy-drives.ts';
import { LEGACY_LOADS } from './machine-curated-legacy-loads.ts';
import { LEGACY_CONTROL } from './machine-curated-legacy-control.ts';
import { LEGACY_HYBRID } from './machine-curated-legacy-hybrid.ts';
import { LEGACY_TIMING } from './machine-curated-legacy-timing.ts';
import { conceptFingerprint } from './machine-curated-fingerprint.ts';
import { CURATED_CIRCUIT_MISSIONS } from './machine-curated-circuits.ts';
import { CURATED_PHYSICAL_MISSIONS } from './machine-curated-physical.ts';
import { WALLED_MISSIONS } from './walled/missions.ts';
import { SPATIAL_MISSIONS } from './spatial-missions/missions.ts';
import { WORKSHOP_MISSIONS } from './workshop/missions.ts';
import { WALLED3D_BLAST_MISSIONS, WALLED3D_LATE_MISSIONS, WALLED3D_MISSIONS } from './walled3d/missions.ts';
import { campaignTitle, currentRevision } from './machine-curated-revisions.ts';
import type { CampaignMission } from './machine-curated-types.ts';

export const CURATED_SOURCES = [
  ...LEGACY_FOUNDATIONS,
  ...LEGACY_TRANSPORT,
  ...LEGACY_DRIVES,
  ...LEGACY_LOADS,
  ...LEGACY_CONTROL,
  ...LEGACY_TIMING,
  ...LEGACY_HYBRID,
  ...CURATED_CIRCUIT_MISSIONS,
  ...CURATED_PHYSICAL_MISSIONS,
  ...WALLED_MISSIONS,
  ...SPATIAL_MISSIONS,
  ...WORKSHOP_MISSIONS,
  ...WALLED3D_MISSIONS,
  ...WALLED3D_LATE_MISSIONS,
  ...WALLED3D_BLAST_MISSIONS,
].map(currentRevision);

export async function publishedCampaign(): Promise<CampaignMission[]> {
  const entries = await Promise.all(
    CURATED_SOURCES.map(async (puzzle) => {
      const index = AUTHORED.findIndex(({ level }) => level === puzzle.level);
      if (index < 0) throw Error('Curated mission is not in append-only authored registry: ' + puzzle.level.title);
      return {
        ...puzzle.metadata,
        hints: [puzzle.metadata.hints[0], puzzle.metadata.hints[1]] as [string, string],
        id: authoredId(index),
        version: 1 as const,
        ...(puzzle.replaces === undefined ? {} : { replaces: puzzle.replaces }),
        title: campaignTitle(puzzle.level.title),
        fingerprint: await conceptFingerprint(puzzle.level),
        par: puzzle.solution.length,
      };
    }),
  );
  const difficulty = ['Foundation', 'Apprentice', 'Engineer', 'Inventor', 'Master'];
  return entries.toSorted(
    (a, b) =>
      a.chapter - b.chapter ||
      difficulty.indexOf(a.difficulty) - difficulty.indexOf(b.difficulty) ||
      a.estimateMinutes - b.estimateMinutes,
  );
}
