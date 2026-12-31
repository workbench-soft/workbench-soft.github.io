// Writes store/app-store-listing.json to App Store Connect: name, subtitle and privacy URL per language, then the
// description, keywords, promotional text and URLs of the version being prepared. Run inside Bitwarden:
// mise run app-store-listing
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Append --kinetic to select the standalone app and its matching listing together.
const cliArgs = process.argv.slice(2);
if (cliArgs.length && (cliArgs.length !== 1 || cliArgs[0] !== '--kinetic')) throw new Error('Expected only --kinetic');
const kinetic = cliArgs.length === 1;
const BUNDLE = kinetic ? 'com.workbenchsoft.kinetic' : 'com.workbenchsoft.games';
const listing = kinetic ? 'store/kinetic-app-store-listing.json' : 'store/app-store-listing.json';
type Doc = { data: { id: string; attributes: Record<string, string> }[] | { id: string } };

/** One call through asc.ts of the workspace repo, which signs the token with the vault key. */
function asc(method: string, path: string, body?: object): Doc {
  const args = ['--no-warnings', `${process.env.WBS_ROOT}/scripts/asc.ts`, method, path, JSON.stringify(body ?? {})];
  const out = spawnSync(process.execPath, args, { encoding: 'utf8' }).stdout;
  const status = Number(out.slice(0, 3));
  if (status >= 300) throw new Error(`${method} ${path}: ${out.slice(0, 600)}`);
  return out.length > 5 ? (JSON.parse(out.slice(out.indexOf('{'))) as Doc) : { data: [] };
}

const list = (path: string) => asc('GET', path).data as { id: string; attributes: Record<string, string> }[];

/** Updates the row of each locale, or creates it under its parent. */
function upsert(type: string, rowsPath: string, parent: [string, string], locale: string, attributes: object) {
  // A new name in one table can add the row of the other, so each call reads the rows again.
  const row = list(rowsPath).find((r) => r.attributes.locale === locale);
  if (row) return asc('PATCH', `/v1/${type}/${row.id}`, { data: { type, id: row.id, attributes } });
  const relationships = { [parent[0]]: { data: { type: `${parent[0]}s`, id: parent[1] } } };
  return asc('POST', `/v1/${type}`, { data: { type, attributes: { locale, ...attributes }, relationships } });
}

if (import.meta.main) {
  const { urls, locales } = JSON.parse(readFileSync(listing, 'utf8')) as {
    urls: Record<string, string>;
    locales: Record<string, Record<string, string>>;
  };
  const APP = list(`/v1/apps?filter[bundleId]=${BUNDLE}`)[0]?.id;
  if (!APP) throw new Error(`No App Store Connect app for ${BUNDLE}`);
  const info = list(`/v1/apps/${APP}/appInfos`).find((i) => i.attributes.appStoreState !== 'READY_FOR_SALE');
  const version = list(`/v1/apps/${APP}/appStoreVersions?filter[appStoreState]=PREPARE_FOR_SUBMISSION`)[0];
  if (!info || !version) throw new Error('No app info or version in preparation');
  const infoRows = `/v1/appInfos/${info.id}/appInfoLocalizations`;
  const versionRows = `/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations`;
  Object.entries(locales).forEach(([locale, { name, subtitle, ...text }]) => {
    upsert('appInfoLocalizations', infoRows, ['appInfo', info.id], locale, {
      name,
      subtitle,
      privacyPolicyUrl: urls.privacyPolicyUrl,
    });
    const { supportUrl, marketingUrl } = urls;
    upsert('appStoreVersionLocalizations', versionRows, ['appStoreVersion', version.id], locale, {
      ...text,
      supportUrl,
      marketingUrl,
    });
    console.log(`${locale} done`);
  });
}
