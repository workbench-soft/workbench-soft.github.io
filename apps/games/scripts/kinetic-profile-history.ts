import type { InventoryApi } from './kinetic-profile-inventory.ts';
import {
  AUDIT_START,
  WORKER_PATH,
  historyThroughBaseline,
  record,
  result,
  timestamp,
  uuid,
} from './kinetic-profile-history-pages.ts';

function versionTime(entry: Record<string, unknown>) {
  return timestamp(record(entry.metadata).created_on);
}

function deploymentTime(entry: Record<string, unknown>) {
  return timestamp(entry.created_on);
}

function assertDisabledVersion(version: Record<string, unknown>) {
  const bindings = record(version.resources).bindings;
  if (!Array.isArray(bindings)) throw Error('Version bindings unavailable');
  const flags = bindings.map(record).filter((binding) => binding.name === 'PROFILE_API_ENABLED');
  const profiles = bindings.map(record).some((binding) => binding.name === 'PROFILES');
  if (!profiles && flags.length === 0) return;
  if (flags.length !== 1 || flags[0].type !== 'plain_text' || flags[0].text !== '0')
    throw Error('Historical profile API was not demonstrably disabled');
}

export async function auditProfileHistory(api: InventoryApi) {
  const versions = await historyThroughBaseline(api, 'versions', 'items', versionTime);
  const deployments = await historyThroughBaseline(api, 'deployments', 'deployments', deploymentTime);
  const ids = new Set<string>();
  let previous: number | undefined;
  for (const version of versions) {
    const { id, number } = version;
    if (!uuid(id) || typeof number !== 'number' || !Number.isSafeInteger(number) || number < 1)
      throw Error('Invalid version sequence');
    if (previous !== undefined && number !== previous - 1) throw Error('Worker version history gap');
    previous = number;
    ids.add(id);
    if (versionTime(version) < AUDIT_START) break;
  }
  let deploymentCount = 0;
  for (const deployment of deployments) {
    if (!Array.isArray(deployment.versions) || !deployment.versions.length)
      throw Error('Deployment versions unavailable');
    let percentage = 0;
    for (const entry of deployment.versions.map(record)) {
      if (!uuid(entry.version_id) || typeof entry.percentage !== 'number' || !(entry.percentage > 0))
        throw Error('Invalid deployed version');
      percentage += entry.percentage;
      ids.add(entry.version_id);
    }
    if (Math.abs(percentage - 100) > 0.001) throw Error('Incomplete deployment traffic allocation');
    deploymentCount++;
    if (deploymentTime(deployment) < AUDIT_START) break;
  }
  const all = [...ids];
  for (let offset = 0; offset < all.length; offset += 4) {
    await Promise.all(
      all.slice(offset, offset + 4).map(async (id) => {
        const version = result(await api(WORKER_PATH + '/versions/' + id));
        if (version.id !== id) throw Error('Version identity mismatch');
        assertDisabledVersion(version);
      }),
    );
  }
  // The final list read detects changes during the audit without disclosing IDs.
  const latest = result(await api(WORKER_PATH + '/versions?per_page=100&page=1')).items;
  if (!Array.isArray(latest) || record(latest[0]).id !== versions[0].id) throw Error('Version changed during audit');
  const active = result(await api(WORKER_PATH + '/deployments?per_page=100&page=1')).deployments;
  if (!Array.isArray(active) || record(active[0]).id !== deployments[0].id)
    throw Error('Deployment changed during audit');
  return { since: new Date(AUDIT_START).toISOString(), versionsChecked: ids.size, deploymentsChecked: deploymentCount };
}
