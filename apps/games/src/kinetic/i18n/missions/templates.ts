import { PARTS } from '../../../shared/machine.ts';
import { V2_PATTERNS } from '../../../shared/machine-v2-patterns.ts';

/** Payloads the procedural campaign can pick; see `machine-campaign.ts`. */
export const CAMPAIGN_PAYLOADS = ['ball', 'steel', 'cork', 'marble'] as const;

/** Difficulty names the generators and the curated campaign show. */
export const DIFFICULTIES = [
  'Foundation',
  'Apprentice',
  'Engineer',
  'Inventor',
  'Master',
  'Discovery',
  'Workshop',
  'Mechanics',
  'Automation',
  'Timing',
  'Logic',
  'Master workshop',
  'Advanced design',
  'Intermediate design',
] as const;

/**
 * English shapes of generated mission text. Each mirrors the string the
 * generator builds, so the English lookup reproduces the source exactly.
 */
export function templateText(): Record<string, string> {
  const text: Record<string, string> = {
    'template.campaign.title': '{difficulty} / {n}',
    'template.remix.title': 'Remix {n} / {titles}',
    'template.remix.combined': 'Finish both jobs in one run.',
    'template.power.title': 'Power lab {n} / {title}',
    'template.v2.title': 'V2 · {seed} / {title}',
    'v2.sentence.fan': 'Use the fan to move the ball into the receiver.',
    'v2.sentence.magnet': 'Use the magnet to move the steel into the receiver.',
    'v2.sentence.hamster': 'Use the hamster to move the ball into the receiver.',
    'v2.sentence.conveyor': 'Use the conveyor to move the crate into the receiver.',
    'v2.sentence.barrier':
      'The launched payload must then strike the receiver barrier; crossing the target alone does not count.',
    'v2.sentence.tick': 'Required output starts at tick {n}.',
    'v2.hint.needed': 'Every listed input and transmission is needed.',
    'v2.hint.guide': 'Placement guide: {parts}.',
    'v2.hint.connections': 'Connections: {wiring}.',
    'v2.hint.near': '{part} near ({x}, {y})',
    'v2.hint.delay': '{part} near ({x}, {y}), delay {n} ticks',
    'v2.hint.at': '{part} at ({x}, {y})',
  };
  for (const kind of CAMPAIGN_PAYLOADS) {
    text['template.campaign.description.' + kind] =
      'Deliver the ' +
      PARTS[kind].name.toLowerCase() +
      ' from A to B using the supplied track pieces. Rotate and join the slopes.';
  }
  for (const pattern of V2_PATTERNS) {
    text['v2.' + pattern.id + '.title'] = pattern.title;
    text['v2.' + pattern.id + '.objective'] = pattern.objective;
  }
  return text;
}
