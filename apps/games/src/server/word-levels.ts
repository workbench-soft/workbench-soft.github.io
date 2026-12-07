import {
  fromTerms,
  hasPos,
  levelPlan,
  pickByPlan,
  type Mix,
  type PoolTerm,
  type PoolWord,
} from '@workbench-soft/word-pool';
import en from '@workbench-soft/word-pool/en-terms.json';
import ru from '@workbench-soft/word-pool/ru-terms.json';
import type { Difficulty, Lang } from '../shared/protocol.ts';
import type { Random } from './util.ts';

/** Nouns in small letters, one word or a dashed one: a thing to draw that a guess can match. */
const drawable = (rows: unknown): PoolWord[] =>
  fromTerms(rows as PoolTerm[]).filter(
    (w) => hasPos(w, ['noun']) && w.t === w.t.toLowerCase() && /^[\p{L}-]+$/u.test(w.t),
  );

/** The shared word pool, the one Memoire teaches from, for each language of LEVEL_LANGS. */
const POOLS: Partial<Record<Lang, PoolWord[]>> = { en: drawable(en), ru: drawable(ru) };

/**
 * Medium aims at B2 with some B1 and C1. Hard aims at C2, and about 1 word in 5 steps down
 * to C1 or B2, so a round stays hard with now and then a simpler word.
 */
const LEVELS: Record<Exclude<Difficulty, 'easy'>, { target: number; mix: Mix }> = {
  medium: { target: 3, mix: { lower: 0.3, upper: 0.15 } },
  hard: { target: 5, mix: { lower: 0.2 } },
};

/**
 * `count` words at the difficulty that the game hasn't used, or null for easy or a language with no pool.
 * The host's own words join at the target level.
 */
export function levelWords(
  lang: Lang,
  difficulty: Difficulty,
  count: number,
  used: readonly string[],
  custom: readonly string[],
  random: Random,
): string[] | null {
  const pool = POOLS[lang];
  if (difficulty === 'easy' || !pool) return null;
  const { target, mix } = LEVELS[difficulty];
  const taken = new Set(used);
  const words = [...custom.map((t) => ({ t, l: target })), ...pool].filter((w) => !taken.has(w.t));
  return pickByPlan([words], levelPlan(count, target, mix, random), random).map((w) => w.t);
}
