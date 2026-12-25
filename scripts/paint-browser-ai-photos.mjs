import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runSelectionChecks } from './paint-browser-ai-photo-run.mjs';
import { loadPicture } from './paint-browser-picture-asset.mjs';

const { photos } = JSON.parse(await readFile(new URL('./paint-browser-ai-photos.json', import.meta.url)));
// One click misses these: it takes the blanket of the horse, and the elephant with the rock in front of it.
const misses = ['horse', 'elephant'];
const overlaps = [];

async function* cases() {
  for (const { name, outline, url, sha256 } of photos) {
    const bytes = await loadPicture({ url, sha256 });
    yield { name, outline, image: 'data:image/jpeg;base64,' + bytes.toString('base64') };
  }
}

await runSelectionChecks(cases(), (name, { iou }) => {
  overlaps.push(iou);
  if (!misses.includes(name))
    assert.ok(iou >= 0.5, `${name} overlap with its outline must be at least 0.5, got ${iou}`);
});
const mean = overlaps.reduce((sum, iou) => sum + iou, 0) / photos.length;
console.log(`Smart select photos: ${photos.length}, mean overlap ${mean.toFixed(3)}`);
assert.ok(mean >= 0.65, 'Mean overlap over all photos, known misses included');
