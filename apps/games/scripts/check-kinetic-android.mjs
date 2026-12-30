import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { appEntry } from './app-entry.ts';

const cwd = mkdtempSync(join(tmpdir(), 'kinetic-'));
const main = 'app/src/main';
const assets = join(cwd, 'android', main, 'assets');
const run = (mode, app = '', banner = '') =>
  spawnSync(process.execPath, [resolve('scripts/kinetic-android.mjs'), mode], {
    cwd,
    encoding: 'utf8',
    env: {
      KINETIC_ADMOB_APP_ID: app,
      PUBLIC_ADMOB_BANNER_ANDROID: banner,
      PUBLIC_KINETIC_DIRECT: mode === 'test' ? '1' : '0',
      KINETIC_VERSION: '2026.12.31.9',
    },
  });
try {
  for (const file of [
    'app/build.gradle',
    main + '/AndroidManifest.xml',
    main + '/res/values/strings.xml',
    main + '/java/com/workbenchsoft/games/GamesActivity.kt',
  ]) {
    cpSync(join('android', file), join(cwd, 'android', file));
  }
  mkdirSync(join(assets, 'public/games/kinetic'), { recursive: true });
  writeFileSync(join(assets, 'public/games/kinetic/index.html'), 'Kinetic');
  writeFileSync(join(assets, 'public/index.html'), appEntry);
  writeFileSync(join(assets, 'capacitor.config.json'), '{}');
  assert.match(run('release').stderr, /dedicated Kinetic/);
  assert.match(
    run('release', 'ca-app-pub-8598703460892343~1509665312', 'ca-app-pub-8598703460892343/4481644716').stderr,
    /dedicated Kinetic/,
  );
  const test = run('test');
  assert.equal(test.status, 0, test.stderr);
  const read = (file) => readFileSync(join(cwd, 'android-kinetic', file), 'utf8');
  assert.match(read(main + '/AndroidManifest.xml'), /REQUEST_INSTALL_PACKAGES/);
  assert.match(read('app/build.gradle'), /versionName "2026.12.31.9"/);
  assert.match(read('app/build.gradle'), /applicationId "com\.workbenchsoft\.kinetic"/);
  assert.doesNotMatch(read('app/build.gradle'), /8598703460892343/);
  assert.ok(read(main + '/assets/public/index.html').includes('/games/kinetic/index.html'));
  assert.equal(readFileSync(join(assets, 'public/index.html'), 'utf8'), appEntry);
  assert.doesNotMatch(read(main + '/AndroidManifest.xml'), /autoVerify/);
  assert.match(read(main + '/res/values/strings.xml'), />Kinetic</);
  assert.equal(read(main + '/AndroidManifest.xml').match(/@mipmap\/kinetic/g)?.length, 2);
  assert.match(read(main + '/res/mipmap-anydpi-v26/kinetic.xml'), /@drawable\/ic_launcher_foreground/);
  assert.match(read(main + '/res/drawable/ic_launcher_foreground.xml'), /kineticArm/);
  assert.ok(read(main + '/res/mipmap-anydpi/kinetic.xml').includes('@color/ic_launcher_background'));
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
