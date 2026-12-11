import type { ActorLabel } from '../shared/machine-room-records.ts';
import type { RoomActivityCopy } from './room-activity-copy.ts';
import { fill } from './i18n/define.ts';

/** The translated name of an actor (you, a guest, a former member or a numbered member with a role), without ids. */
export function actorName(copy: RoomActivityCopy, label: ActorLabel): string {
  if (label.self) return copy.you;
  if (label.former) return copy.former;
  if (!label.who) return copy.guest;
  const name = fill(copy.member, { n: label.who });
  return label.role ? name + ' · ' + copy.roles[label.role] : name;
}

const operations = new Map<string, keyof RoomActivityCopy['ops']>([
  ['put', 'put'],
  ['edit', 'edit'],
  ['delete', 'delete'],
  ['delete-parts', 'delete'],
  ['link', 'link'],
  ['unlink', 'unlink'],
  ['disconnect', 'unlink'],
  ['translate-parts', 'move'],
  ['arrange-parts', 'arrange'],
  ['insert-fragment', 'paste'],
  ['history-undo', 'undo'],
  ['history-redo', 'redo'],
  ['snapshot-restore', 'restore'],
]);

/** A translated name for an edit command type; unknown types read as a design edit. */
export const operationName = (copy: RoomActivityCopy, op: string) => copy.ops[operations.get(op) ?? 'other'];

const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
];

/** "3 minutes ago" in the given language, through the platform's own wording. */
export function relativeTime(lang: string, at: number | undefined, now: number): string {
  if (!at) return '';
  const format = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  const seconds = Math.round((at - now) / 1000);
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
  }
  return format.format(0, 'second');
}
