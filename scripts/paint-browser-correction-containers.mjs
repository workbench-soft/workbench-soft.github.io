import assert from 'node:assert/strict';
import { crc32 } from 'node:zlib';
import { exportPng } from './paint-browser-correction-profile.mjs';
import { containers, untaggedWebp } from './paint-browser-correction-container-fixtures.mjs';
import {
  openPaint,
  openProfileProject,
  reloadRecoveredProfile,
  saveProfileProject,
} from './paint-browser-correction-profile-fixture.mjs';

function raster(page) {
  return page
    .locator('#image')
    .evaluate((canvas) => [...canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data]);
}

function archive(png) {
  for (let offset = 8; offset + 12 <= png.length;) {
    const size = png.readUInt32BE(offset);
    if (png.toString('ascii', offset + 4, offset + 8) === 'pwBS') return { offset, size };
    offset += size + 12;
  }
}

function preservedSource(project, bytes) {
  const [layer] = JSON.parse(project).layers;
  assert.equal(layer.retainedSourcePng, true);
  const png = Buffer.from(layer.png.split(',')[1], 'base64');
  const { offset, size } = archive(png);
  assert.deepEqual(png.subarray(offset + 8, offset + 8 + size), bytes, 'exact original container bytes');
  return png;
}

async function applyExposure(page) {
  await page.locator('#colorCorrection').click();
  const dialog = page.getByRole('dialog', { name: 'Color correction', exact: true });
  const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
  await exposure.fill('0.5');
  await exposure.blur();
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
}

async function checkIgnoredAttachment(page, project, png) {
  const portable = JSON.parse(project);
  delete portable.layers[0].retainedSourcePng;
  await openProfileProject(page, 'ordinary-png-reader.paint.json', Buffer.from(JSON.stringify(portable)));
  const ordinary = await raster(page);
  const { offset, size } = archive(png);
  const end = offset + 8 + size;
  png.fill(0, offset + 8, end);
  png.writeUInt32BE(crc32(png.subarray(offset + 4, end)), end);
  portable.layers[0].png = 'data:image/png;base64,' + png.toString('base64');
  await saveProfileProject(page);
  await openProfileProject(page, 'opaque-attachment.paint.json', Buffer.from(JSON.stringify(portable)));
  assert.deepEqual(await raster(page), ordinary, 'ordinary PNG decoding ignores opaque attachment content');
}

export async function verifyTaggedProfileContainers(browser, url, { unmanagedWebp = false } = {}) {
  for (const { type, suffix, bytes, opaque, alpha } of containers) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
    const name = 'profile.' + suffix;
    try {
      await openPaint(page, url);
      await page.locator('#file').setInputFiles({ name, mimeType: type, buffer: bytes });
      await page.waitForFunction(() => document.querySelector('#status').textContent === 'Image opened locally.');
      const original = await raster(page);
      assert.deepEqual(
        original.filter((_, index) => index % 4 === 3),
        alpha,
      );
      if (unmanagedWebp && suffix === 'webp') {
        assert.deepEqual(original.slice(0, 16), untaggedWebp);
      } else {
        opaque.forEach((value, index) =>
          assert.ok(Math.abs(original[index] - value) <= 2, type + ' ICC byte ' + index),
        );
      }
      await applyExposure(page);
      const corrected = await raster(page);
      assert.notDeepEqual(corrected, original);
      const project = await saveProfileProject(page);
      const png = preservedSource(project, bytes);
      await reloadRecoveredProfile(page, name);
      assert.deepEqual(await raster(page), corrected);
      preservedSource(await saveProfileProject(page), bytes);
      await openProfileProject(page, 'profile-container.paint.json', project);
      assert.deepEqual(await raster(page), corrected);
      preservedSource(await saveProfileProject(page), bytes);
      const exported = await exportPng(page, (data) => assert.equal(archive(data), undefined));
      assert.deepEqual(exported, corrected, 'flat export matches pixels without retaining the source attachment');
      await checkIgnoredAttachment(page, project, png);
    } finally {
      await page.close();
    }
  }
  console.log('W08 ICC JPEG and WebP originals survive project/recovery; flattened PNG omits the attachment');
}
