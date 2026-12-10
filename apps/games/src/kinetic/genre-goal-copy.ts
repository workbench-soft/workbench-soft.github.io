import { defineCopy, fill } from './i18n/define.ts';
import type { Goal } from '../shared/machine-level-types.ts';
import { isGenreGoalKind } from '../shared/machine-genre-goal-types.ts';
import en from './i18n/text/genre-goals/en.ts';
import ru from './i18n/text/genre-goals/ru.ts';
import de from './i18n/text/genre-goals/de.ts';
import fr from './i18n/text/genre-goals/fr.ts';
import es from './i18n/text/genre-goals/es.ts';
import zh from './i18n/text/genre-goals/zh.ts';
import ja from './i18n/text/genre-goals/ja.ts';
import ko from './i18n/text/genre-goals/ko.ts';
import nb from './i18n/text/genre-goals/nb.ts';

export const genreGoalCopy = defineCopy('kinetic.genre-goals', en, { ru, de, fr, es, zh, ja, ko, nb });

/** Short canvas label of a G14 goal, or undefined for other goal kinds. */
export function genreGoalLabel(goal: Pick<Goal, 'kind'>, locale?: string): string | undefined {
  return isGenreGoalKind(goal.kind) ? genreGoalCopy(locale).label[goal.kind] : undefined;
}

/** The player's rules for a G14 goal, in their language; empty for other goal kinds. */
export function genreGoalRules(goal: Goal, locale?: string): string[] {
  if (!isGenreGoalKind(goal.kind)) return [];
  const t = genreGoalCopy(locale);
  const hold = goal.holdTicks ?? (goal.kind === 'balance' ? 120 : 0);
  const after = goal.afterTicks ?? (goal.kind === 'protect' ? 300 : 0);
  const state = t.state[goal.state ?? (goal.kind === 'protect' ? 'broken' : 'on')];
  const rules = [
    fill(t.rule[goal.kind], {
      count: goal.count ?? 1,
      y: goal.y,
      ticks: goal.kind === 'protect' ? after : hold,
      state,
    }),
  ];
  if (hold && goal.kind !== 'balance') rules.push(fill(t.hold, { ticks: hold }));
  if (after && goal.kind !== 'protect') rules.push(fill(t.after, { ticks: after }));
  return rules;
}
