import { defineCopy } from './i18n/define.ts';
import { revealEurope } from './i18n/custom-reveal-europe.ts';
import { revealAsia } from './i18n/custom-reveal-asia.ts';

const en = {
  legend: 'Player help',
  label: 'Players can reveal',
  none: 'Nothing, keep the hint and solution private',
  hint: 'The hint',
  solution: 'The hint and the full solution',
  help: 'Players choose when to open it. The server replays a shared solution before it publishes the revision.',
  showHint: 'Show the author’s hint',
  loadSolution: 'Load the author’s solution',
  loaded: 'The author’s solution is loaded. Test it or change it.',
};
export type RevealText = { [K in keyof typeof en]: string };

/** Text for the author's reveal choice and the player's hint and solution controls. */
export const revealCopy = defineCopy('custom-reveal', en, { ...revealEurope, ...revealAsia });
