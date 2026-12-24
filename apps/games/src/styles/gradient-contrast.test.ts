import { describe, expect, it } from 'vitest';
import { colors, partyRules, resolve, worstContrast } from './gradient-contrast.ts';

const rules = partyRules(import.meta.dirname);
const GAMES = ['guess', 'telephone', 'duel'];

/** The gradients with words on them: the rule of the gradient, then the rules that color its words. */
const TEXT: Record<string, { inks: string[]; games?: string[]; hover?: boolean }> = {
  '.btn': { inks: ['.btn'], hover: true },
  '.btn-play, .hero .btn-big': { inks: ['.btn-play, .hero .btn-big'], hover: true },
  '.mode.on': { inks: ['.mode.on'], games: GAMES },
  '.play-bar': { inks: ['.play-bar', '.play-bar .muted'], games: GAMES },
  '.podium .place:first-child': { inks: ['.podium .place:first-child'] },
};
/** Large headings with the gradient in the letters. They need 3 against the page. */
const HEADINGS = ['.hero h1, .join h1'];
/** Pictures, edges, glows and tints. No text takes its contrast from them. */
const DECOR = [
  '.btn-play::after, .hero .btn-big::after',
  '.game-art',
  '.game-art, .game-card .game-art',
  '.game-telephone .game-art',
  '.game-duel .game-art',
  '.timer',
  '.invite',
  '.animal.on',
  '.overlay-low',
  'body::before',
];

const background = (values: Map<string, string>) => values.get('background') ?? values.get('background-image') ?? '';
const last = (selector: string, name: string) =>
  rules.findLast((rule) => rule.selector === selector && rule.values.has(name))?.values.get(name);

/** The custom properties of a theme, with the color pair of a game on top. */
function palette(dark: boolean, game?: string) {
  const vars = new Map<string, string>();
  for (const rule of rules) {
    const root = rule.selector === ':root' || (game && rule.selector.split(', ').includes(`.mode-${game}`));
    if (root && (dark || !rule.dark)) for (const [name, value] of rule.values) vars.set(name, value);
  }
  return vars;
}

describe('text on a gradient', () => {
  it('has each gradient of the party styles on one of the lists', () => {
    const found = rules.filter((rule) => background(rule.values).includes('gradient(')).map((rule) => rule.selector);
    expect([...new Set(found)].toSorted()).toEqual([...Object.keys(TEXT), ...HEADINGS, ...DECOR].toSorted());
  });

  for (const theme of ['light', 'dark']) {
    const dark = theme === 'dark';
    for (const [selector, { inks, games = [undefined], hover }] of Object.entries(TEXT))
      for (const game of games)
        it(`reads on ${selector}${game ? ` of ${game}` : ''} in the ${theme} theme`, () => {
          const vars = palette(dark, game);
          const stops = colors(resolve(last(selector, 'background')!, vars));
          for (const ink of inks) {
            const [color] = colors(resolve(last(ink, 'color')!, vars));
            for (const brightness of hover ? [1, 1.08] : [1])
              expect(worstContrast(stops, color, brightness)).toBeGreaterThanOrEqual(4.5);
          }
        });

    it(`reads the gradient headings in the ${theme} theme`, () => {
      const vars = palette(dark);
      const [page] = colors(vars.get('--bg')!);
      for (const heading of HEADINGS)
        expect(worstContrast(colors(resolve(last(heading, 'background')!, vars)), page)).toBeGreaterThanOrEqual(3);
    });
  }
});
