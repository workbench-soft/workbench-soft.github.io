import { AUTHORED_LEVELS, authoredId } from '../../../shared/machine-authored-public.ts';
import { AUTHORED } from '../../../shared/machine-authored.ts';
import { LEVELS } from '../../../shared/machine-classics.ts';
import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from '../../../shared/machine-curated-campaign.ts';
import { CURATED_SOURCES } from '../../../shared/machine-curated-source.ts';
import type { Level } from '../../../shared/machine-level-types.ts';
import { DIFFICULTIES, templateText } from './templates.ts';

export type MissionText = Record<string, string>;

function levelText(out: MissionText, prefix: string, level: Level) {
  out[prefix + '.title'] = level.title;
  out[prefix + '.description'] = level.description;
  if (level.hint) out[prefix + '.hint'] = level.hint;
}

/**
 * Every English mission string the browser shows, keyed by a stable mission
 * id and field path. Generated missions use the templates beside this file.
 */
export function clientMissionText(): MissionText {
  const out: MissionText = {};
  for (const chapter of CAMPAIGN_CHAPTERS) {
    out['chapter.' + chapter.id + '.title'] = chapter.title;
    out['chapter.' + chapter.id + '.description'] = chapter.description;
  }
  for (const name of DIFFICULTIES) out['difficulty.' + name] = name;
  LEVELS.forEach((level, index) => levelText(out, 'classic.' + index, level));
  AUTHORED_LEVELS.forEach((level, index) => levelText(out, 'authored.' + authoredId(index), level));
  for (const mission of CURATED_CAMPAIGN) {
    const prefix = 'campaign.' + mission.id;
    out[prefix + '.title'] = mission.title;
    out[prefix + '.twist'] = mission.twist;
    mission.hints.forEach((hint, i) => (out[prefix + '.hints.' + i] = hint));
    mission.alternatives.forEach((text, i) => (out[prefix + '.alternatives.' + i] = text));
    mission.forbidden.forEach((text, i) => (out[prefix + '.forbidden.' + i] = text));
  }
  return { ...out, ...templateText() };
}

/** Construction hints the Worker serves on request; they stay out of the browser bundle. */
export function finalHintText(): MissionText {
  const ids = new Map(AUTHORED.map(({ level }, index) => [level, authoredId(index)]));
  const out: MissionText = {};
  for (const { level, metadata } of CURATED_SOURCES) out['campaign.' + ids.get(level) + '.hints.2'] = metadata.hints[2];
  return out;
}

