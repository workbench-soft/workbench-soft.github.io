// Run from apps/games after cap sync in a fresh build checkout.
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { basename } from 'node:path';

const id = 'com.workbenchsoft.kinetic';
const app = 'android-kinetic/app';
const main = app + '/src/main';
const read = (path) => readFileSync(path, 'utf8');
const replace = (path, from, to) => {
  const before = read(path);
  const after = before.replace(from, to);
  if (after === before) throw Error('Unexpected Android template: ' + path);
  writeFileSync(path, after);
};

const release = process.argv[2] === 'release';
if (!release && process.argv[2] !== 'test') throw Error('Choose test or release');
const publisher = 'ca-app-pub-8598703460892343';
const ads = release ? process.env.KINETIC_ADMOB_APP_ID : 'ca-app-pub-3940256099942544~3347511713';
const banner = process.env.PUBLIC_ADMOB_BANNER_ANDROID;
if (
  release &&
  (ads?.split('~')[0] !== publisher ||
    ads.length !== publisher.length + 11 ||
    !/~\d{10}$/.test(ads) ||
    ads.endsWith('~1509665312') ||
    banner?.split('/')[0] !== publisher ||
    banner.length !== publisher.length + 11 ||
    !/\/\d{10}$/.test(banner) ||
    banner.endsWith('/4481644716'))
) {
  throw Error('Set dedicated Kinetic AdMob app and banner IDs');
}
if (existsSync('android-kinetic')) throw Error('Use a fresh checkout');
cpSync('android', 'android-kinetic', {
  recursive: true,
  filter: (path) => !['build', '.gradle', '.idea'].includes(basename(path)),
});
replace(app + '/build.gradle', 'applicationId "com.workbenchsoft.games"', 'applicationId "' + id + '"');
replace(
  app + '/build.gradle',
  'findProperty("admobAppId") ?: "ca-app-pub-8598703460892343~1509665312"',
  JSON.stringify(ads),
);
replace(main + '/res/values/strings.xml', /Workbench Games|com\.workbenchsoft\.games/g, (value) =>
  value === 'Workbench Games' ? 'Kinetic' : id,
);
replace(main + '/AndroidManifest.xml', /<intent-filter android:autoVerify="true">[\s\S]*?<\/intent-filter>/, '');
const resources = fileURLToPath(new URL('../kinetic-android/res/', import.meta.url));
cpSync(resources, main + '/res', { recursive: true });
replace(main + '/AndroidManifest.xml', /@mipmap\/ic_launcher(?:_round)?/g, '@mipmap/kinetic');
const config = main + '/assets/capacitor.config.json';
writeFileSync(config, JSON.stringify({ ...JSON.parse(read(config)), appId: id, appName: 'Kinetic' }));
const root = main + '/assets/public';
if (!existsSync(root + '/games/kinetic/index.html')) throw Error('Missing bundled Kinetic page');
replace(root + '/index.html', '/games/index.html', '/games/kinetic/index.html');
