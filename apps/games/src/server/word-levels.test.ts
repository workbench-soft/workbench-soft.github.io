import { describe, expect, it } from 'vitest';
import en from '@workbench-soft/word-pool/en-terms.json';
import ru from '@workbench-soft/word-pool/ru-terms.json';
import { DEFAULT_SETTINGS, type Settings } from '../shared/protocol.ts';
import { letterPositions } from '../shared/words.ts';
import { makeRoom } from './test-helpers.ts';
import { levelWords } from './word-levels.ts';
import { guessChoices, WORD_LISTS } from './word-source.ts';

const levelOf = new Map(
  (en as [string, number, string][]).concat(ru as [string, number, string][]).map(([t, l]) => [t, l]),
);
const settings = (over: Partial<Settings>): Settings => ({ ...DEFAULT_SETTINGS, ...over });

describe('word levels', () => {
  it('deals hard English words mostly from C2, now and then a simpler one', () => {
    const words = Array.from({ length: 100 }, () => levelWords('en', 'hard', 3, [], [], Math.random)!).flat();
    const levels = words.map((w) => levelOf.get(w) ?? -1);
    expect(levels.every((l) => l >= 3)).toBe(true);
    const c2 = levels.filter((l) => l === 5).length / levels.length;
    expect(c2).toBeGreaterThan(0.65);
    expect(c2).toBeLessThan(0.95);
  });

  it('deals Russian words at the level too', () => {
    const words = levelWords('ru', 'hard', 3, [], [], Math.random)!;
    expect(words).toHaveLength(3);
    expect(words.every((w) => /^[а-яё-]+$/.test(w))).toBe(true);
  });

  it('aims medium at B2', () => {
    const words = Array.from({ length: 100 }, () => levelWords('en', 'medium', 3, [], [], Math.random)!).flat();
    const b2 = words.filter((w) => levelOf.get(w) === 3).length / words.length;
    expect(b2).toBeGreaterThan(0.4);
  });

  it('skips words the game used and repeats none', () => {
    const first = levelWords('en', 'hard', 3, [], [], Math.random)!;
    const next = levelWords('en', 'hard', 3, first, [], Math.random)!;
    expect(new Set(next).size).toBe(3);
    expect(next.some((w) => first.includes(w))).toBe(false);
  });

  it('keeps the hand made list for easy and for a language with no pool', () => {
    expect(levelWords('en', 'easy', 3, [], [], Math.random)).toBeNull();
    const de = guessChoices(settings({ wordLang: 'de', difficulty: 'hard' }), [], Math.random);
    expect(de.every((w) => WORD_LISTS.de.includes(w))).toBe(true);
  });

  it('offers 3 words in a hard room', () => {
    const { room, join, view } = makeRoom();
    join(['a', 'b']);
    room.message('a', { t: 'settings', settings: { kids: false, difficulty: 'hard', rounds: 1 } }, 0);
    room.message('a', { t: 'start' }, 0);
    const drawer = room.guess!.drawerId;
    expect(room.settings.difficulty).toBe('hard');
    expect(view(drawer).guess!.choices).toHaveLength(3);
  });
});

describe('letter hints', () => {
  it('open up to half the letters, evenly over the whole turn', () => {
    const { room, join, view } = makeRoom();
    join(['a', 'b']);
    room.message('a', { t: 'settings', settings: { kids: false, customWords: 'watermelon', customOnly: false } }, 0);
    room.message('a', { t: 'start' }, 0);
    const game = room.guess!;
    game.choices = ['watermelon'];
    room.message(game.drawerId, { t: 'pick', index: 0 }, 0);
    const turn = game.turnTime;
    expect(game.hintAt).toEqual([1, 2, 3, 4, 5].map((i) => Math.round((turn * i) / 6)));
    const guesser = game.drawerId === 'a' ? 'b' : 'a';
    room.alarm(game.hintAt.at(-1)!);
    const shown = [...view(guesser).guess!.hint].filter((c) => c !== '_').length;
    expect(shown).toBe(letterPositions('watermelon').length / 2);
  });
});
