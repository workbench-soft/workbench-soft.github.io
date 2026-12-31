import { afterEach, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({
  getPurchases: vi.fn<() => Promise<unknown>>(),
  restorePurchases: vi.fn<() => Promise<void>>(),
}));
vi.mock('@capgo/native-purchases', () => ({ NativePurchases: store, PURCHASE_TYPE: { INAPP: 'inapp' } }));

const receipt = { productIdentifier: 'kinetic_remove_ads' };
async function iosStore() {
  vi.stubEnv('PUBLIC_KINETIC_IOS', '1');
  return import('./android-store.ts');
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('syncs explicit restores and queries only current StoreKit entitlements', async () => {
  const { ownership } = await iosStore();
  store.getPurchases.mockResolvedValueOnce({ purchases: [receipt] });
  expect(await ownership(true)).toBe(true);
  expect(store.restorePurchases).toHaveBeenCalledBefore(store.getPurchases);
  expect(store.getPurchases).toHaveBeenCalledWith({ productType: 'inapp', onlyCurrentEntitlements: true });
});

it('clears cached access after a refund and accepts a new purchase without manual restore', async () => {
  const { ownership, cachedPurchase } = await iosStore();
  const revoked = { ...receipt, revocationDate: '2026-12-30T00:00:00Z' };
  let value = '1';
  vi.stubGlobal('localStorage', {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next;
    },
  });
  store.getPurchases
    .mockResolvedValueOnce({ purchases: [revoked] })
    .mockResolvedValueOnce({ purchases: [revoked, receipt] });
  expect(await ownership()).toBe(false);
  expect(cachedPurchase()).toBe(false);
  expect(await ownership()).toBe(true);
  expect(cachedPurchase()).toBe(true);
  expect(store.restorePurchases).not.toHaveBeenCalled();
});
