// Creates the remove_ads purchase from store/app-store-release.json: the purchase, its texts in 9 languages, the
// A$2.99 price of Play, every territory and the review shot. A rerun reuses the purchase and updates its texts.
import { app, call, release, upload } from './asc-rows.ts';

const iap = release.iap;
const { id: appId } = await app();
const ref = (id: string) => ({ data: { type: 'inAppPurchases', id } });

let [item] = await call('GET', `/v1/apps/${appId}/inAppPurchasesV2?filter[productId]=${iap.productId}`);
item ??= (
  await call('POST', '/v2/inAppPurchases', {
    data: {
      type: 'inAppPurchases',
      attributes: {
        name: iap.referenceName,
        productId: iap.productId,
        inAppPurchaseType: 'NON_CONSUMABLE',
        reviewNote: iap.reviewNote,
      },
      relationships: { app: { data: { type: 'apps', id: appId } } },
    },
  })
)[0];
console.log(`purchase ${item.id} ${item.attributes.state}`);
if (item.attributes.state !== 'MISSING_METADATA' && !process.argv.includes('--force')) process.exit(0);

const type = 'inAppPurchaseLocalizations';
const rows = await call('GET', `/v2/inAppPurchases/${item.id}/${type}`);
for (const [locale, text] of Object.entries(iap.locales as Record<string, object>)) {
  const row = rows.find((r) => r.attributes.locale === locale);
  if (row) await call('PATCH', `/v1/${type}/${row.id}`, { data: { type, id: row.id, attributes: text } });
  else
    await call('POST', `/v1/${type}`, {
      data: { type, attributes: { locale, ...text }, relationships: { inAppPurchaseV2: ref(item.id) } },
    });
}
console.log('texts done');

const points = await call(
  'GET',
  `/v2/inAppPurchases/${item.id}/pricePoints?filter[territory]=${iap.baseTerritory}&limit=8000`,
);
const point = points.find((p) => p.attributes.customerPrice === iap.price);
if (!point) throw new Error(`No ${iap.baseTerritory} price point at ${iap.price}`);
await call('POST', '/v1/inAppPurchasePriceSchedules', {
  data: {
    type: 'inAppPurchasePriceSchedules',
    relationships: {
      inAppPurchase: ref(item.id),
      baseTerritory: { data: { type: 'territories', id: iap.baseTerritory } },
      manualPrices: { data: [{ type: 'inAppPurchasePrices', id: '${price}' }] },
    },
  },
  included: [
    {
      type: 'inAppPurchasePrices',
      id: '${price}',
      attributes: { startDate: null },
      relationships: { inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: point.id } } },
    },
  ],
});
console.log(`price ${iap.price} ${iap.baseTerritory} done`);

const territories = (await call('GET', '/v1/territories?limit=200'))
  .filter((t) => !release.excludedTerritories.includes(t.id))
  .map((t) => ({ type: 'territories', id: t.id }));
await call('POST', '/v1/inAppPurchaseAvailabilities', {
  data: {
    type: 'inAppPurchaseAvailabilities',
    attributes: { availableInNewTerritories: true },
    relationships: { inAppPurchase: ref(item.id), availableTerritories: { data: territories } },
  },
});
console.log(`${territories.length} territories done`);

await upload('inAppPurchaseAppStoreReviewScreenshots', 'store/screenshots/iap-review.png', {
  inAppPurchaseV2: ref(item.id),
});
console.log('review shot done');
