import { expect, it, vi } from 'vitest';
const mock = vi.hoisted(() => ({
  getPurchases: vi.fn<() => Promise<unknown>>(),
  purchaseProduct: vi.fn<() => Promise<unknown>>(),
}));
vi.mock('@capgo/native-purchases', () => ({ NativePurchases: mock, PURCHASE_TYPE: { INAPP: 'inapp' } }));
import { paid, ownership, buy } from './android-store.ts';
const receipt = { productIdentifier: 'remove_ads', purchaseState: '1' };
it('rejects pending and unrelated purchases', () => {
  expect(paid({ ...receipt, purchaseState: '2' })).toBe(false);
  expect(paid({ ...receipt, productIdentifier: 'other' })).toBe(false);
});
it('restores ownership and drops refunded purchases', async () => {
  mock.getPurchases.mockResolvedValueOnce({ purchases: [receipt] }).mockResolvedValueOnce({ purchases: [] });
  expect(await ownership()).toBe(true);
  expect(await ownership()).toBe(false);
});
it('never consumes permanent purchases', async () => {
  mock.purchaseProduct.mockResolvedValueOnce(receipt);
  expect(await buy()).toBe(true);
  expect(mock.purchaseProduct).toHaveBeenCalledWith(
    expect.objectContaining({ isConsumable: false, autoAcknowledgePurchases: true }),
  );
});
