import { mergeCampaignRecord, type CampaignRecord } from './campaign-notebook-record.ts';
import { COMPLETION_VERSIONS, completionVersionKey } from './personal-progress-record.ts';
import { decodeProgressBackup, type PortableCompletion, type ProgressBackup } from './progress-backup-record.ts';

// Account sync is smaller than a file export so one profile record stays bounded.
export const SYNC_RECORDS = 1000;
export const SYNC_BYTES = 1024 * 1024;

const byLevel = (a: { level: number }, b: { level: number }) => a.level - b.level;
const byKey = (a: CampaignRecord, b: CampaignRecord) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);

function mergeCompletions(lists: PortableCompletion[][]) {
  const levels = new Map<number, Map<string, PortableCompletion['identities'][number]>>();
  for (const entry of lists.flat()) {
    const versions = levels.get(entry.level) ?? new Map();
    for (const identity of entry.identities) versions.set(completionVersionKey(identity), identity);
    if (versions.size > COMPLETION_VERSIONS) throw Error('Too many mission versions to sync');
    levels.set(entry.level, versions);
  }
  return [...levels].map(([level, versions]) => ({
    level,
    identities: [...versions].toSorted(([a], [b]) => (a < b ? -1 : 1)).map(([, identity]) => identity),
  }));
}

function mergeNotebooks(lists: CampaignRecord[][]) {
  const records = new Map<string, CampaignRecord>();
  for (const entry of lists.flat()) records.set(entry.key, mergeCampaignRecord(records.get(entry.key), entry));
  return [...records.values()];
}

/** Canonical progress content without the save time, for change detection. */
export function progressContent(value: ProgressBackup) {
  const { completed, notebook } = decodeProgressBackup(value);
  return JSON.stringify([completed.toSorted(byLevel), notebook.toSorted(byKey)]);
}

// Completions merge by stable level and mission version; results keep the better score.
// Synced progress stays personal: no source claims verification.
export function mergeProgressDocuments(previous: ProgressBackup | undefined, incoming: ProgressBackup, now: number) {
  const sources = [previous, incoming].filter((entry): entry is ProgressBackup => !!entry).map(decodeProgressBackup);
  const completed = mergeCompletions(sources.map((entry) => entry.completed)).toSorted(byLevel);
  const notebook = mergeNotebooks(sources.map((entry) => entry.notebook)).toSorted(byKey);
  if (completed.length > SYNC_RECORDS || notebook.length > SYNC_RECORDS) throw Error('Progress too large to sync');
  const merged = decodeProgressBackup({ ...incoming, savedAt: now, completed, notebook });
  if (previous && progressContent(previous) === progressContent(merged)) return { value: previous, changed: false };
  return { value: merged, changed: true };
}
