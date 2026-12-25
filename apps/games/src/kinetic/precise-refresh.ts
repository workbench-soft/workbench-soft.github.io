import { preciseCopy } from './precise-copy.ts';
import { preciseRefreshCopy } from './precise-refresh-copy.ts';
import type { PoseSnapshot } from './precise-model.ts';

const partId = (key: string) => {
  try {
    const value: unknown = JSON.parse(key);
    return Array.isArray(value) ? String(value[0]) : '';
  } catch {
    return '';
  }
};

// Say whether an unfinished entry was refreshed for the same part or dropped for another one.
// With nothing unfinished, the part has just arrived: its last message stays, so a screen reader gets to it.
export function refreshStatus(
  previous: PoseSnapshot,
  next: PoseSnapshot,
  dirty: boolean,
  locale?: string,
  current = '',
) {
  const before = partId(previous.key);
  if (!dirty) return before && before === partId(next.key) ? current : '';
  if (!before || before === partId(next.key)) return preciseCopy(locale).refreshed;
  return preciseRefreshCopy(locale).discarded.replace('{name}', previous.name || before);
}
