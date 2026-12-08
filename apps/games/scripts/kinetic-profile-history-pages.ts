import type { InventoryApi } from './kinetic-profile-inventory.ts';

export const WORKER_PATH = '/workers/scripts/workbench-games';
const PAGE_SIZE = 100;
const MAX_PAGES = 10;
export const AUDIT_START = Date.parse('2026-12-07T00:00:00Z');

export function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid history record');
  return value as Record<string, unknown>;
}

export function result(response: Record<string, unknown>) {
  if (response.success !== true) throw Error('History request failed');
  return record(response.result);
}

export function uuid(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
}

export function timestamp(value: unknown) {
  const time = typeof value === 'string' ? Date.parse(value) : NaN;
  if (!Number.isFinite(time)) throw Error('Invalid history timestamp');
  return time;
}

// Fetch newest through a pre-profile baseline. Reject gaps or ambiguous
// pagination rather than interpreting missing data as a safe configuration.
export async function historyThroughBaseline(
  api: InventoryApi,
  resource: 'versions' | 'deployments',
  field: 'items' | 'deployments',
  created: (entry: Record<string, unknown>) => number,
) {
  const entries: Record<string, unknown>[] = [];
  const ids = new Set<string>();
  let previous = Infinity;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const response = await api(WORKER_PATH + '/' + resource + '?per_page=' + PAGE_SIZE + '&page=' + page);
    const items = result(response)[field];
    if (!Array.isArray(items) || !items.length) throw Error('History baseline unavailable');
    for (const item of items.map(record)) {
      const time = created(item);
      if (!uuid(item.id) || ids.has(item.id) || time > previous) throw Error('Invalid history sequence');
      previous = time;
      ids.add(item.id);
      entries.push(item);
    }
    if (previous < AUDIT_START) return entries;
  }
  throw Error('History baseline outside bounded inventory');
}
