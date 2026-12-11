import { defineCopy } from './i18n/define.ts';
import { starterEurope } from './i18n/text/starter-europe.ts';
import { starterAsia } from './i18n/text/starter-asia.ts';

type Key =
  | 'heading'
  | 'question'
  | 'learn'
  | 'learnTip'
  | 'examples'
  | 'gravity'
  | 'gravityTip'
  | 'chain'
  | 'chainTip'
  | 'circuit'
  | 'circuitTip';
export type StarterCopy = Record<Key, string>;

const en: StarterCopy = {
  heading: 'What would you like to make?',
  question: 'Build a machine from parts. Run it to see what happens. In Campaign, solve a goal.',
  learn: 'Show me how',
  learnTip: 'Best first step. Place a ball, build a ramp and press Run.',
  examples: 'Explore working machines',
  gravity: 'A rolling ball',
  gravityTip: 'Ball + ramp + landing cushion. Watch gravity.',
  chain: 'Chain reaction',
  chainTip: 'Ramps + paddle + dominoes. Follow the motion.',
  circuit: 'Switch and motor',
  circuitTip: 'Switch + wire + wheel. Learn how signals work.',
};
const resolve = defineCopy('starter.modes', en, { ...starterEurope, ...starterAsia });

/** The start screen text in the language of a BCP 47 tag, English for others. */
export const starterCopy = (language?: string) => resolve(language);
