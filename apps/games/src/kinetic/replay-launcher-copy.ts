import { defineCopy } from './i18n/define.ts';
import { replayText } from './i18n/text/replay/index.ts';
import { knownServerText } from './server-text-copy.ts';

const en = {
  title: 'Run replays',
  description: 'Capture a paused run, scrub its timeline, and save or export a replay.',
  capture: 'Capture replay',
  library: 'Open replay library',
  opening: 'Opening replay studio…',
  ready: 'Ready to capture the current run.',
  reconnect: 'Reconnect before capturing a replay.',
  unavailable: 'Replay capture is unavailable in this room.',
  pause: 'Pause the simulation to capture its current run.',
  run: 'Run or Step the machine before capturing a replay.',
  saving: 'Wait for the simulation to finish saving.',
};
export type ReplayLauncherText = typeof en;

/** English reasons that `replay-capture.ts` returns; the UI maps them back to keys. */
export const replayCaptureText = en;
const reasons = ['reconnect', 'unavailable', 'pause', 'run', 'saving'] as const;
const resolve = defineCopy('replay.launcher', en, replayText('launcher'));

export function replayLauncherCopy(locale?: string) {
  const copy = resolve(locale);
  return {
    ...copy,
    reason: (reason: string) => {
      const key = reasons.find((candidate) => en[candidate] === reason);
      if (key) return { text: copy[key], lang: copy.lang };
      // Replay errors from the Worker arrive as its English text.
      const server = knownServerText(reason, undefined, copy.lang);
      return server ? { text: server, lang: copy.lang } : { text: reason, lang: 'en' as const };
    },
  };
}
