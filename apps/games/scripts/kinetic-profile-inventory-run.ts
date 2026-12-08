import { auditProfileInventory, type InventoryApi } from './kinetic-profile-inventory.ts';
import { auditProfileHistory } from './kinetic-profile-history.ts';

const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!account || !/^[a-f0-9]{32}$/i.test(account) || !token) throw Error('Inventory credentials unavailable');

// Only read the documented Cloudflare API. Never print response bodies,
// object identifiers, binding values, URLs or credentials.
function resource(path: string) {
  if (path.endsWith('/settings')) return 'worker-settings';
  if (path.includes('/objects?')) return 'profile-objects';
  if (path.includes('/namespaces?')) return 'namespaces';
  if (path.includes('/versions?')) return 'version-list';
  if (path.includes('/versions/')) return 'version-detail';
  return 'deployments';
}

const api: InventoryApi = async (path) => {
  const response = await fetch('https://api.cloudflare.com/client/v4/accounts/' + account + path, {
    headers: { Authorization: 'Bearer ' + token },
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    console.error('KINETIC_PROFILE_AUDIT_HTTP', JSON.stringify({ resource: resource(path), status: response.status }));
    throw Error('Inventory API request failed');
  }
  const value: unknown = await response.json();
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid inventory response');
  return value as Record<string, unknown>;
};

let phase = 'initial-inventory';
try {
  const inventory = await auditProfileInventory(api);
  console.info('KINETIC_PROFILE_INVENTORY', JSON.stringify(inventory));
  if (inventory.storedProfileObjects !== 0) {
    console.error('Historical profile storage exists; migration or further evidence required.');
    process.exitCode = 1;
  } else {
    phase = 'history';
    const history = await auditProfileHistory(api);
    console.info('KINETIC_PROFILE_HISTORY', JSON.stringify(history));
    phase = 'inventory-recheck';
    const recheck = await auditProfileInventory(api);
    if (recheck.profileObjects !== inventory.profileObjects || recheck.storedProfileObjects !== 0)
      throw Error('Profile inventory changed during audit');
  }
} catch (error) {
  // Only exact, locally generated validation messages can appear in logs.
  // Unknown exceptions may contain sensitive URLs or response data.
  const reasons = new Set([
    'Profile API must be disabled during inventory',
    'Expected exactly one production profile namespace',
    'Invalid profile inventory entry',
    'Profile inventory continuation missing',
    'Profile inventory count mismatch',
    'Worker settings unavailable',
    'Worker bindings unavailable',
    'Inventory request unsuccessful',
    'History baseline unavailable',
    'History baseline outside bounded inventory',
    'Invalid history sequence',
    'Worker version history gap',
    'Historical profile API was not demonstrably disabled',
    'Version bindings unavailable',
    'Version changed during audit',
    'Deployment changed during audit',
    'Profile inventory changed during audit',
    'Inventory API request failed',
  ]);
  const reason = error instanceof Error && reasons.has(error.message) ? error.message : 'Unclassified audit failure';
  console.error('KINETIC_PROFILE_AUDIT_FAILED', JSON.stringify({ phase, reason }));
  console.error('KINETIC_PROFILE_INVENTORY incomplete; keep deletion gate disabled.');
  process.exitCode = 1;
}
