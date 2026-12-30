import { NativePurchases, PURCHASE_TYPE } from '@capgo/native-purchases';
import { load, save } from '../game/storage.ts';

const productIdentifier = 'remove_ads';
const productType = PURCHASE_TYPE.INAPP;
const key = 'kinetic.remove_ads';
type Receipt = { productIdentifier: string; purchaseState?: string };
export function paid(receipt: Receipt) {
  return receipt.productIdentifier === productIdentifier && receipt.purchaseState === '1';
}
export const cachedPurchase = () => load(key) === '1';
export async function ownership() {
  const { purchases } = await NativePurchases.getPurchases({ productType });
  const owned = purchases.some(paid);
  save(key, owned ? '1' : '0');
  return owned;
}
export async function offer() {
  const { product } = await NativePurchases.getProduct({ productIdentifier, productType });
  return product.priceString;
}
export async function buy() {
  const receipt = await NativePurchases.purchaseProduct({
    productIdentifier,
    productType,
    isConsumable: false,
    autoAcknowledgePurchases: true,
  });
  if (!paid(receipt)) return false;
  save(key, '1');
  return true;
}
