import { defineCopy, fill } from './i18n/define.ts';
import { replayText } from './i18n/text/replay/index.ts';

const en = {
  summary: 'Saved replays',
  limit: 'Up to five replays and 1 MiB on this device. Export a file to keep a separate copy.',
  refresh: 'Refresh saved replays',
  empty: 'No saved replays yet. Preview a run, then choose Save replay.',
  preview: 'Preview',
  export: 'Export',
  remove: 'Remove',
  confirmText: 'Remove the saved replay “{name}” from this device?',
  name: 'Replay name',
  save: 'Save replay',
  exportReplay: 'Export replay',
  exported: 'Replay file exported.',
  /** Status text that `replay-storage.ts` and its hook report in English. */
  messages: {
    loading: 'Loading saved replays…',
    refreshed: 'Saved replays refreshed.',
    loaded: 'Saved replays loaded.',
    saved: 'Replay saved on this device.',
    removed: 'Saved replay removed.',
    unreadable: 'A saved replay record is unreadable.',
    unavailable: 'Replay storage is unavailable. You can still preview and export a run.',
    full: 'Replay storage is full. Export and remove an older replay first.',
    failed: 'Replay could not be saved.',
    exportOnly: 'Replay storage is unavailable. Export this preview to keep it.',
    invalid: 'Invalid saved replay.',
  },
};
export type ReplayStorageText = { [K in keyof typeof en]: K extends 'messages' ? typeof en.messages : string };

const resolve = defineCopy('replay.storage', en, replayText('storage'));
const keys = Object.keys(en.messages) as (keyof typeof en.messages)[];

export function replayStorageCopy(locale?: string) {
  const copy = resolve(locale);
  return {
    ...copy,
    confirm: (name: string) => fill(copy.confirmText, { name }),
    message: (value: string) => {
      const key = keys.find((candidate) => en.messages[candidate] === value);
      return key ? { text: copy.messages[key], lang: copy.lang } : { text: value, lang: 'en' as const };
    },
  };
}
