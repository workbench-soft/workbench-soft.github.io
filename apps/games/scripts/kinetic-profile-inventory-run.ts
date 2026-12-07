import { auditProfileInventory, type InventoryApi } from './kinetic-profile-inventory.ts';

import { auditProfileHistory } from './kinetic-profile-history.ts';

const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!account || !/^[a-f0-9]{32}$/i.test(account) || !token) throw Error('Inventory credentials unavailable');

// Only read the documented Cloudflare API. Never print response bodies,
// object identifiers, binding values, URLs or credentials.
const api: InventoryApi = async (path) => {
  const response = await fetch('https://api.cloudflare.com/client/v4/accounts/' + account + path, {
    headers: { Authorization: 'Bearer ' + token },
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error('Cloudflare inventory HTTP status ' + response.status);
  const value: unknown = await response.json();
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid inventory response');
  return value as Record<string, unknown>;
};

try {
  const inventory = await auditProfileInventory(api);
  console.info('KINETIC_PROFILE_INVENTORY', JSON.stringify(inventory));
  if (inventory.storedProfileObjects !== 0) {
    console.error('Historical profile storage exists; migration or further evidence required.');
    process.exitCode = 1;
  } else {
    const history = await auditProfileHistory(api);
    console.info('KINETIC_PROFILE_HISTORY', JSON.stringify(history));
    const recheck = await auditProfileInventory(api);
    if (recheck.profileObjects !== inventory.profileObjects || recheck.storedProfileObjects !== 0)
      throw Error('Profile inventory changed during audit');
  }
} catch {
  // Unexpected API errors can contain URLs or other sensitive metadata.
  console.error('KINETIC_PROFILE_INVENTORY incomplete; keep deletion gate disabled.');
  process.exitCode = 1;
}
