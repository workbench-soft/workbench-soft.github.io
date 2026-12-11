// Uploads store/screenshots/iphone-*.png as the 6.9-inch iPhone set and ipad-*.png as the 13-inch iPad set of the
// version being prepared, in en-US; the other languages show them too. Old shots in a set go first.
import { readdirSync } from 'node:fs';
import { app, call, preparing, upload } from './asc-rows.ts';

const DIR = 'store/screenshots';
const KINDS = { iphone: 'APP_IPHONE_67', ipad: 'APP_IPAD_PRO_3GEN_129' };
const version = await preparing((await app()).id);
const locs = await call('GET', `/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations`);
const loc = locs.find((l) => l.attributes.locale === 'en-US');
if (!loc) throw new Error('No en-US version texts, run app-store-listing first');
const sets = await call('GET', `/v1/appStoreVersionLocalizations/${loc.id}/appScreenshotSets`);

for (const [device, kind] of Object.entries(KINDS)) {
  let set = sets.find((s) => s.attributes.screenshotDisplayType === kind);
  set ??= (
    await call('POST', '/v1/appScreenshotSets', {
      data: {
        type: 'appScreenshotSets',
        attributes: { screenshotDisplayType: kind },
        relationships: { appStoreVersionLocalization: { data: { type: 'appStoreVersionLocalizations', id: loc.id } } },
      },
    })
  )[0];
  for (const old of await call('GET', `/v1/appScreenshotSets/${set.id}/appScreenshots`))
    await call('DELETE', `/v1/appScreenshots/${old.id}`);
  const files = readdirSync(DIR)
    .filter((f) => f.startsWith(`${device}-`) && f.endsWith('.png'))
    .toSorted();
  for (const name of files) {
    await upload('appScreenshots', `${DIR}/${name}`, {
      appScreenshotSet: { data: { type: 'appScreenshotSets', id: set.id } },
    });
    console.log(`${name} done`);
  }
}
