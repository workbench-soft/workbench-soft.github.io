import { isLang, type Lang } from './langs.ts';

export type Mode = 'guess' | 'telephone' | 'duel';
export type Speed = 'fast' | 'normal' | 'slow';
/** How hard the words of guess the drawing are. */
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
/** Word languages of the shared pool. Medium and hard take it, the others keep the hand made lists. */
export const LEVEL_LANGS: readonly Lang[] = ['en', 'ru'];
export const isDifficulty = (v: unknown): v is Difficulty => DIFFICULTIES.includes(v as Difficulty);

export type Settings = {
  mode: Mode;
  rounds: number;
  drawTime: number;
  wordLang: Lang;
  hints: boolean;
  customWords: string;
  customOnly: boolean;
  speed: Speed;
  /** Kids mode: picture words, tap guesses, longer turns, no letter hints. */
  kids: boolean;
  /** Easy takes the hand made lists. Medium and hard take the shared word pool in English and Russian. */
  difficulty: Difficulty;
};

export const DEFAULT_SETTINGS: Settings = {
  mode: 'guess',
  rounds: 3,
  drawTime: 80,
  wordLang: 'en',
  hints: true,
  customWords: '',
  customOnly: false,
  speed: 'normal',
  kids: false,
  difficulty: 'medium',
};

export const ROUND_OPTIONS = [1, 2, 3, 4, 5, 6, 8, 10];
export const DRAW_TIME_OPTIONS = [30, 45, 60, 80, 100, 120, 150, 180];

/** Copies each valid field the host sent into the room settings. False when the message holds no object. */
export function mergeSettings(s: Settings, next: Partial<Settings> | undefined): boolean {
  if (!next || typeof next !== 'object') return false;
  if (next.mode === 'guess' || next.mode === 'telephone' || next.mode === 'duel') s.mode = next.mode;
  if (typeof next.rounds === 'number' && ROUND_OPTIONS.includes(next.rounds)) s.rounds = next.rounds;
  if (typeof next.drawTime === 'number' && DRAW_TIME_OPTIONS.includes(next.drawTime)) s.drawTime = next.drawTime;
  if (isLang(next.wordLang)) s.wordLang = next.wordLang;
  if (typeof next.hints === 'boolean') s.hints = next.hints;
  if (typeof next.kids === 'boolean') s.kids = next.kids;
  if (isDifficulty(next.difficulty)) s.difficulty = next.difficulty;
  if (typeof next.customOnly === 'boolean') s.customOnly = next.customOnly;
  if (typeof next.customWords === 'string') s.customWords = next.customWords.slice(0, 5000);
  if (next.speed === 'fast' || next.speed === 'normal' || next.speed === 'slow') s.speed = next.speed;
  return true;
}
