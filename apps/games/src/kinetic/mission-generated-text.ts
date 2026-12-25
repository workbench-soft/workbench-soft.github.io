import { AUTHORED_LEVELS, authoredId } from '../shared/machine-authored-public.ts';
import type { Level } from '../shared/machine-level-types.ts';
import { POWER_START } from '../shared/machine-power-remix-builder.ts';
import { REMIX_START } from '../shared/machine-remix-builder.ts';
import { difficultyText, missionTemplate, missionText } from './mission-text.ts';
import { fromList } from '../shared/machine-deferred-list.ts';

export type LevelText = Pick<Level, 'title' | 'description' | 'hint' | 'difficulty'>;

/** Mission text kept in the language tables under a prefix. */
export function stored(prefix: string, level: Level): LevelText {
  return {
    title: missionText(prefix + '.title', level.title),
    description: missionText(prefix + '.description', level.description),
    hint: level.hint && missionText(prefix + '.hint', level.hint),
    difficulty: level.difficulty && difficultyText(level.difficulty),
  };
}

const authoredText = (index: number) => stored('authored.' + authoredId(index), AUTHORED_LEVELS[index]!);

export function campaignText(level: Level): LevelText {
  const kind = level.parts[0]?.kind ?? 'ball';
  const n = level.title.slice(level.title.lastIndexOf(' ') + 1);
  return {
    title: missionTemplate('template.campaign.title', { difficulty: difficultyText(level.difficulty!), n }),
    description: missionTemplate('template.campaign.description.' + kind),
    difficulty: difficultyText(level.difficulty!),
  };
}

const titleLookup = fromList(AUTHORED_LEVELS, () => {
  const titles = AUTHORED_LEVELS.map((level) => level.title);
  return { titles, index: new Map(titles.map((title, index) => [title, index] as const).toReversed()) };
});

export function remixText(index: number, level: Level): LevelText {
  const { titles, index: titleIndex } = titleLookup();
  const rest = level.title.slice(('Remix ' + (index - REMIX_START + 1) + ' / ').length);
  // A remix title joins one or two authored titles with ' + '.
  const pair = titleIndex.has(rest)
    ? [titleIndex.get(rest)!]
    : titles.flatMap((title, a) => {
        const b = rest.startsWith(title + ' + ') ? titleIndex.get(rest.slice(title.length + 3)) : undefined;
        return b === undefined ? [] : [[a, b]];
      })[0];
  if (!pair) return level;
  const texts = pair.map(authoredText);
  const combined = level.completion === 'accumulate' ? ' ' + missionTemplate('template.remix.combined') : '';
  return {
    title: missionTemplate('template.remix.title', {
      n: index - REMIX_START + 1,
      titles: texts.map((text) => text.title).join(' + '),
    }),
    description: texts.map((text) => text.description).join(' ') + combined,
    hint: texts.map((text) => text.hint).join(' '),
    difficulty: level.difficulty && difficultyText(level.difficulty),
  };
}

export function powerText(index: number, level: Level): LevelText {
  const titleIndex = titleLookup().index;
  const n = POWER_START - index + 1;
  const source = titleIndex.get(level.title.slice(('Power lab ' + n + ' / ').length));
  if (source === undefined) return level;
  const text = authoredText(source);
  return {
    ...text,
    title: missionTemplate('template.power.title', { n, title: text.title }),
    difficulty: level.difficulty && difficultyText(level.difficulty),
  };
}
