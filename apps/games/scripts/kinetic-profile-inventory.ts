type RecordValue = Record<string, unknown>;
export type InventoryApi = (path: string) => Promise<RecordValue>;

const NAMESPACES = '/workers/durable_objects/namespaces';
const WORKER = 'workbench-games';
const PAGE_SIZE = 100;
const MAX_PAGES = 100;

function record(value: unknown): RecordValue {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid inventory response');
  return value as RecordValue;
}

function results(response: RecordValue) {
  if (response.success !== true || !Array.isArray(response.result)) throw Error('Inventory request unsuccessful');
  return response.result.map(record);
}

async function profileNamespace(api: InventoryApi) {
  const matches: RecordValue[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const response = await api(NAMESPACES + '?per_page=' + PAGE_SIZE + '&page=' + page);
    const items = results(response);
    matches.push(...items.filter((item) => item.class === 'MachineProfile' && item.script === WORKER));
    const info = response.result_info === undefined ? {} : record(response.result_info);
    if (items.length < PAGE_SIZE || (typeof info.total_pages === 'number' && page >= info.total_pages)) {
      const id = matches[0]?.id;
      if (matches.length !== 1 || typeof id !== 'string' || !/^[a-f0-9]{32}$/i.test(id))
        throw Error('Expected exactly one production profile namespace');
      return id;
    }
  }
  throw Error('Namespace inventory page limit reached');
}

async function countObjects(api: InventoryApi, namespace: string) {
  const ids = new Set<string>();
  const cursors = new Set<string>();
  let cursor: string | undefined;
  let stored = 0;
  for (let page = 0; page < MAX_PAGES; page++) {
    const path = NAMESPACES + '/' + namespace + '/objects?limit=' + PAGE_SIZE;
    const response = await api(path + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''));
    const items = results(response);
    for (const item of items) {
      const { id, hasStoredData } = item;
      if (typeof id !== 'string' || !/^[a-f0-9]{64}$/i.test(id) || typeof hasStoredData !== 'boolean')
        throw Error('Invalid profile inventory entry');
      if (ids.has(id)) throw Error('Repeated profile inventory entry');
      ids.add(id);
      if (hasStoredData) stored++;
    }
    const info = response.result_info === undefined ? {} : record(response.result_info);
    if (info.cursor === undefined || info.cursor === null || info.cursor === '') {
      if (items.length >= PAGE_SIZE) throw Error('Profile inventory continuation missing');
      if (typeof info.total_count === 'number' && info.total_count !== ids.size)
        throw Error('Profile inventory count mismatch');
      return { objects: ids.size, stored };
    }
    if (typeof info.cursor !== 'string' || cursors.has(info.cursor)) throw Error('Invalid inventory continuation');
    cursor = info.cursor;
    cursors.add(cursor);
  }
  throw Error('Profile inventory page limit reached');
}

export async function auditProfileInventory(api: InventoryApi) {
  const settings = await api('/workers/scripts/' + WORKER + '/settings');
  if (settings.success !== true) throw Error('Worker settings unavailable');
  const bindings = record(settings.result).bindings;
  if (!Array.isArray(bindings)) throw Error('Worker bindings unavailable');
  const flags = bindings.map(record).filter((binding) => binding.name === 'PROFILE_API_ENABLED');
  if (flags.length !== 1 || flags[0].type !== 'plain_text' || flags[0].text !== '0')
    throw Error('Profile API must be disabled during inventory');
  const inventory = await countObjects(api, await profileNamespace(api));
  return { profileApiDisabled: true, profileObjects: inventory.objects, storedProfileObjects: inventory.stored };
}
