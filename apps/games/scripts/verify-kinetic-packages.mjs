import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const mode = process.argv[2] === 'release' ? 'release' : 'debug';
const apk = 'android-kinetic/app/build/outputs/apk/' + mode + '/app-' + mode + '.apk';
const aab = 'android-play/app/build/outputs/bundle/' + mode + '/app-' + mode + '.aab';
function bytes(file, ...names) {
  return execFileSync('unzip', ['-p', file, ...names], { maxBuffer: 256 * 1024 * 1024 });
}
const marker = 'REQUEST_INSTALL_PACKAGES';
assert.ok(
  bytes(apk, 'AndroidManifest.xml').includes(Buffer.from(marker, 'utf16le')) ||
    bytes(apk, 'AndroidManifest.xml').includes(marker),
);
assert.ok(bytes(apk, 'assets/public/index.html').includes('/games/kinetic/index.html'));
assert.ok(bytes(apk, 'assets/public/*.js').includes('KineticUpdate'));
const play = bytes(aab, 'base/manifest/AndroidManifest.xml', 'base/dex/*.dex', 'base/assets/public/*.js');
for (const token of [marker, 'KineticUpdate', 'workbench-soft.github.io/releases?per_page'])
  assert.ok(!play.includes(token), 'Unexpected Play content: ' + token);
console.log('Direct installer present. Play bundle excludes external updates.');
