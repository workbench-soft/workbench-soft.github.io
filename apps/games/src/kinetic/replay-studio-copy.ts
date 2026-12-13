import { defineCopy, fill, pluralOf } from './i18n/define.ts';
import { replayText } from './i18n/text/replay/index.ts';
import { replayLauncherCopy } from './replay-launcher-copy.ts';

const en = {
  eyebrow: 'KINETIC / REPLAY',
  title: 'Review the run',
  close: 'Close replay',
  description: 'A separate, read-only preview. Seek through a recorded run without moving parts or awarding progress.',
  capture: 'Capture current run',
  import: 'Import replay',
  cancel: 'Cancel preparation',
  captureHelp: 'Capture includes the blueprint and recorded control inputs.',
  empty: 'Capture a paused run or import a replay file to begin.',
  victory: 'Recorded goal reproduced',
  timeout: 'Run limit reached',
  paused: 'Paused recording',
  preparedText: 'Prepared {n} physics ticks.',
  partCount: { one: '{n} part', few: '{n} parts', many: '{n} parts', other: '{n} parts' },
  /** Status text that `replay-session.ts` and the file reader report in English. */
  messages: {
    cancelled: 'Replay preparation cancelled. Choose a run to preview.',
    reading: 'Reading replay…',
    rebuilding: 'Rebuilding fixed physics ticks…',
    ready: 'Replay ready. Your workshop is unchanged.',
    worker: 'Replay worker could not start. Reload and try again.',
    failed: 'Replay could not be opened.',
    size: 'Replay files must be at most 256 KiB.',
    invalid: 'Choose a valid Kinetic replay JSON file.',
    captureCancelled: 'Replay capture cancelled.',
    captureTimeout: 'Replay capture timed out. Reconnect and try again.',
    captureInterrupted: 'Connection interrupted. Reconnect and capture again.',
    captureLost: 'Connection interrupted. Capture the replay again after reconnecting.',
  },
};
type Nested = 'partCount' | 'messages';
export type ReplayStudioText = { [K in keyof typeof en]: K extends Nested ? (typeof en)[K] : string };

const resolve = defineCopy('replay.studio', en, replayText('studio'));
const keys = Object.keys(en.messages) as (keyof typeof en.messages)[];

export function replayStudioCopy(locale?: string) {
  const copy = resolve(locale);
  const launcher = replayLauncherCopy(copy.lang);
  const formatter = new Intl.NumberFormat(copy.lang);
  const parts = (count: number) => {
    const form = pluralOf(copy.lang, count);
    const text = form === 'one' || form === 'few' || form === 'many' ? copy.partCount[form] : copy.partCount.other;
    return fill(text, { n: formatter.format(count) });
  };
  return {
    ...copy,
    reason: launcher.reason,
    message: (value: string) => {
      const key = keys.find((candidate) => en.messages[candidate] === value);
      return key ? { text: copy.messages[key], lang: copy.lang } : launcher.reason(value);
    },
    prepared: (tick: number) => fill(copy.preparedText, { n: formatter.format(tick) }),
    parts,
    result: (count: number, phase: string) => {
      const status = phase === 'victory' ? copy.victory : phase === 'timeout' ? copy.timeout : copy.paused;
      return `${parts(count)} · ${status}`;
    },
  };
}
