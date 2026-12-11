import { PARTS, type Kind, type Link } from '../shared/machine.ts';
import { hasSignalOutput, mechanicalChannel, signalInputCapacity } from '../shared/machine-ports.ts';

export type SuggestionChannel = 'contact' | 'gear' | 'belt' | 'wire' | 'hose';
export type SuggestionRecipe = { channel: SuggestionChannel; kinds: readonly Kind[] };

const contact = ['ball', 'marble', 'rubber', 'steel', 'crate', 'cork', 'woodBall', 'block'] as const;
const gears = ['gearSmall', 'gearLarge', 'gearDrive', 'gearPinion', 'gearGiant', 'switchedGear'] as const;
const pulleys = [
  'pulleySmall',
  'pulleyLarge',
  'pulleyDrive',
  'pulleyCompact',
  'pulleyGiant',
  'switchedPulley',
] as const;

export function suggestionRecipes(kind: Kind): SuggestionRecipe[] {
  const spec = PARTS[kind];
  const recipes: SuggestionRecipe[] = [];
  const transmission = mechanicalChannel(kind);
  if (transmission === 'gear') recipes.push({ channel: 'gear', kinds: gears });
  if (transmission === 'belt') recipes.push({ channel: 'belt', kinds: pulleys });
  if (spec.motor !== undefined) recipes.push({ channel: 'contact', kinds: contact });
  if (spec.pneumatic) {
    recipes.push({
      channel: 'hose',
      kinds: ['airCompressor', 'pneumaticPiston', 'airValve', 'strongCompressor', 'pneumaticLift'],
    });
  }
  const signal: Kind[] = [];
  if (signalInputCapacity(kind)) signal.push('manualSwitch', 'sensor', 'manualButton', 'contactSensor');
  if (hasSignalOutput(kind)) signal.push('switchedWheel', 'switchedFan', 'switchedGear', 'timer', 'switchedBelt');
  if (signal.length) recipes.push({ channel: 'wire', kinds: signal });
  return recipes;
}

export function suggestedLinkMatches(channel: SuggestionChannel, type: Link['type']) {
  return channel === type || (channel === 'gear' && type === 'rack');
}
