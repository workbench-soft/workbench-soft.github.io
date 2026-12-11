// Sets what review needs besides the texts and shots: the Games categories, content rights, the age rating, a free
// price, the territories (China needs a game licence, so it stays out) and the review details with the notes of
// store/app-store-release.json. The contact comes from another app of the account, so it stays out of git.
import { ageRating, app, call, preparing, release } from './asc-rows.ts';

const { id: appId } = await app();
const appRef = { data: { type: 'apps', id: appId } };
const info = (await call('GET', `/v1/apps/${appId}/appInfos`)).find(
  (i) => i.attributes.state !== 'READY_FOR_DISTRIBUTION',
);
if (!info) throw new Error('No editable app info');
const category = (id: string) => ({ data: { type: 'appCategories', id } });
await call('PATCH', `/v1/appInfos/${info.id}`, {
  data: {
    type: 'appInfos',
    id: info.id,
    relationships: {
      primaryCategory: category('GAMES'),
      primarySubcategoryOne: category('GAMES_FAMILY'),
      primarySubcategoryTwo: category('GAMES_WORD'),
      secondaryCategory: category('ENTERTAINMENT'),
    },
  },
});
await call('PATCH', `/v1/apps/${appId}`, {
  data: { type: 'apps', id: appId, attributes: { contentRightsDeclaration: 'DOES_NOT_USE_THIRD_PARTY_CONTENT' } },
});
const [rating] = await call('GET', `/v1/appInfos/${info.id}/ageRatingDeclaration`);
await call('PATCH', `/v1/ageRatingDeclarations/${rating.id}`, {
  data: { type: 'ageRatingDeclarations', id: rating.id, attributes: ageRating() },
});
console.log('categories, content rights and age rating done');

const free = (await call('GET', `/v1/apps/${appId}/appPricePoints?filter[territory]=USA&limit=200`)).find((p) =>
  ['0', '0.0', '0.00'].includes(p.attributes.customerPrice),
);
if (!free) throw new Error('No free price point');
await call('POST', '/v1/appPriceSchedules', {
  data: {
    type: 'appPriceSchedules',
    relationships: {
      app: appRef,
      baseTerritory: { data: { type: 'territories', id: 'USA' } },
      manualPrices: { data: [{ type: 'appPrices', id: '${free}' }] },
    },
  },
  included: [
    {
      type: 'appPrices',
      id: '${free}',
      attributes: { startDate: null },
      relationships: { appPricePoint: { data: { type: 'appPricePoints', id: free.id } } },
    },
  ],
});
console.log('free price done');

const territories = await call('GET', '/v1/territories?limit=200');
const slot = (id: string) => `\${${id}}`;
await call('POST', '/v2/appAvailabilities', {
  data: {
    type: 'appAvailabilities',
    attributes: { availableInNewTerritories: false },
    relationships: {
      app: appRef,
      territoryAvailabilities: { data: territories.map((t) => ({ type: 'territoryAvailabilities', id: slot(t.id) })) },
    },
  },
  included: territories.map((t) => ({
    type: 'territoryAvailabilities',
    id: slot(t.id),
    attributes: { available: !release.excludedTerritories.includes(t.id) },
    relationships: { territory: { data: { type: 'territories', id: t.id } } },
  })),
}).then(
  () => console.log(`${territories.length - release.excludedTerritories.length} territories done`),
  (e: Error) => (/409/.test(e.message) ? console.log(`availability kept: ${e.message}`) : Promise.reject(e)),
);

const other = (await call('GET', '/v1/apps?limit=50')).find((a) => a.id !== appId);
if (!other) throw new Error('No other app to copy the review contact from');
const [otherVersion] = await call('GET', `/v1/apps/${other.id}/appStoreVersions?limit=1`);
const [contact] = await call('GET', `/v1/appStoreVersions/${otherVersion.id}/appStoreReviewDetail`);
const { contactFirstName, contactLastName, contactPhone, contactEmail } = contact.attributes;
const attributes = { contactFirstName, contactLastName, contactPhone, contactEmail, notes: release.notes };
Object.assign(attributes, { demoAccountRequired: false });
const version = await preparing(appId);
const own = await call('GET', `/v1/appStoreVersions/${version.id}/appStoreReviewDetail`).catch(() => []);
const type = 'appStoreReviewDetails';
if (own[0]) await call('PATCH', `/v1/${type}/${own[0].id}`, { data: { type, id: own[0].id, attributes } });
else
  await call('POST', `/v1/${type}`, {
    data: {
      type,
      attributes,
      relationships: { appStoreVersion: { data: { type: 'appStoreVersions', id: version.id } } },
    },
  });
console.log('review details done');
