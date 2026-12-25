import type { Authored } from './machine-puzzle-builder.ts';

export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
export type MissionDifficulty = 'Foundation' | 'Apprentice' | 'Engineer' | 'Inventor' | 'Master';
export type CuratedMetadata = {
  chapter: ChapterId;
  difficulty: MissionDifficulty;
  concepts: string[];
  estimateMinutes: number;
  twist: string;
  hints: [string, string, string];
  alternatives: string[];
  forbidden: string[];
  perturbation: { position: number; angle: number };
};
export type CuratedMission = Authored & { metadata: CuratedMetadata };
export type CampaignMission = Omit<CuratedMetadata, 'hints'> & {
  hints: [string, string];
  id: number;
  version: 1;
  /** The earlier mission this revision took over. Its completions, hints and records count here. */
  replaces?: number;
  title: string;
  fingerprint: string;
  /** Player parts in the reference solution. The map awards its efficiency star at or below it. */
  par: number;
};
