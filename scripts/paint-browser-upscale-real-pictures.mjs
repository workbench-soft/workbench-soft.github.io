import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadPhotographyAsset } from './paint-browser-auto-photography-fixtures.mjs';
import { loadPicture } from './paint-browser-picture-asset.mjs';
import { runRealUpscaleCase } from './paint-browser-upscale-real-case.mjs';
import { compareUpscale } from './paint-browser-upscale-real-similarity.mjs';

const output = { width: 384, height: 256 };
// Photo crops are at least as large as the output, so the original holds all the detail.
const photos = [
  { name: 'face', source: 'jemison.jpg', crop: [3100, 1400, 1152, 768] },
  { name: 'mission-patch', source: 'jemison.jpg', crop: [2250, 3950, 1536, 1024] },
  { name: 'cliff', source: 'yosemite.jpg', crop: [20, 260, 384, 256] },
  { name: 'cat', source: 'chelsea.png', crop: [40, 20, 384, 256] },
  { name: 'coffee', source: 'coffee.png', crop: [90, 40, 384, 256] },
  { name: 'rocket', source: 'rocket.jpg', crop: [120, 120, 384, 256] },
];
// OpenMoji 15.0.0 by the OpenMoji project, CC BY-SA 4.0, https://openmoji.org. Vectors are sharp at any size.
// The line drawings lie on white paper. The color ones keep their transparent background.
const paper = '<rect width="72" height="72" fill="#fff"/>';
const openmoji = 'https://raw.githubusercontent.com/hfg-gmuend/openmoji/15.0.0/';
const drawings = [
  ['line-horse', 'black/svg/1F40E', '813975e013676824ab5ea3646e4b3d1eecaebe5743078c1b2ec198df28515020', paper],
  ['line-bee', 'black/svg/1F41D', 'fa1cebee3aa0e88731d824ff60e1721d8ee05fda5915dc5e3e29f0ec6dedbda4', paper],
  ['line-owl-transparent', 'black/svg/1F989', 'b281eb165317fddc63becfdb2a19ca56975ba6b0a5696f537f2540b4ed90ea52'],
  ['color-butterfly', 'color/svg/1F98B', '47b4971766ec7d4d913142eac844bb33c526b72839209c8acb531483a2f4072d'],
  ['color-owl', 'color/svg/1F989', '9237423e6c8d37e6ba2a02b779183d6a8ebdd212bc8cd4e5c8bc0a7de989ab51'],
];

/** Loads each pinned picture as a data URL with the crop that becomes the original. */
export async function loadUpscalePictures() {
  const pictures = [];
  for (const { name, source, crop } of photos) {
    const type = source.endsWith('.jpg') ? 'jpeg' : 'png';
    const bytes = await loadPhotographyAsset(source);
    pictures.push({ name, photo: { url: `data:image/${type};base64,${bytes.toString('base64')}`, crop } });
  }
  for (const [name, file, sha256, paper] of drawings) {
    // A set size makes the browser draw the vector at 768 px, larger than the output.
    const svg = (await loadPicture({ url: `${openmoji}${file}.svg`, sha256 })).toString();
    const sized = svg.replace(
      /<svg [^>]*>/,
      (tag) => tag.replace('<svg ', '<svg width="768" height="768" ') + (paper ?? ''),
    );
    const url = 'data:image/svg+xml;base64,' + Buffer.from(sized).toString('base64');
    pictures.push({ name, photo: { url, crop: [0, 128, 768, 512], drawing: true } });
  }
  return pictures;
}

/** Enlarges each picture 4 times from a small copy and compares the result with the original. */
export async function runUpscalePictures(page, { model, directory, pictures }) {
  const results = [];
  for (const { name, photo } of pictures) {
    const width = output.width / 4;
    const height = output.height / 4;
    const options = { model, scale: 4, photo, name, directory, width, height };
    const { neural, interpolation, alphaError, durationMs, provider } = await runRealUpscaleCase(page, options);
    const read = async (kind) =>
      'data:image/png;base64,' + (await readFile(join(directory, `${name}-${kind}.png`))).toString('base64');
    const images = { reference: await read('reference'), neural: await read('neural') };
    const compared = await compareUpscale(page, { ...images, interpolation: await read('interpolation') });
    const { structure, detail } = compared.neural;
    const report = `${model}, ${name}: ${JSON.stringify(compared)}`;
    assert.ok(detail > compared.interpolation.detail, `${report}: the model adds detail`);
    // Invented texture costs structure on rough photos, so the model may fall a little behind there.
    const allowed = photo.drawing ? 0 : 0.06;
    assert.ok(structure > compared.interpolation.structure - allowed, `${report}: the shapes stay`);
    results.push({
      name,
      durationMs,
      provider,
      alphaError,
      neural: { psnr: neural.psnr, ...compared.neural },
      interpolation: { psnr: interpolation.psnr, ...compared.interpolation },
    });
  }
  return results;
}
