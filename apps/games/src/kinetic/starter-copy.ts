import { europeanStarterCopy } from './starter-copy-europe.ts';
import { asianStarterCopy } from './starter-copy-asia.ts';

type Key =
  | 'heading'
  | 'question'
  | 'learn'
  | 'learnTip'
  | 'campaign'
  | 'campaignTip'
  | 'blank'
  | 'blankTip'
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
  campaign: 'Play the campaign',
  campaignTip: 'Solve small challenges, then invent more complex machines.',
  blank: 'Build freely',
  blankTip: 'Open an empty workshop. No score, no time limit.',
  examples: 'Explore working machines',
  gravity: 'A rolling ball',
  gravityTip: 'Ball + ramp + landing cushion. Watch gravity.',
  chain: 'Chain reaction',
  chainTip: 'Ramps + paddle + dominoes. Follow the motion.',
  circuit: 'Switch and motor',
  circuitTip: 'Switch + wire + wheel. Learn how signals work.',
};
const translations: Record<string, StarterCopy> = { en, ...europeanStarterCopy, ...asianStarterCopy };

export function starterCopy(language: string): StarterCopy {
  const locale = language.toLowerCase().split('-')[0];
  const key = locale === 'no' ? 'nb' : locale;
  return Object.hasOwn(translations, key) ? (translations[key] ?? en) : en;
}
