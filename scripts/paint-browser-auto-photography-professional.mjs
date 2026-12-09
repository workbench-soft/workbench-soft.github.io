import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { hash, linear } from './paint-browser-auto-photography-fixtures.mjs';

const studio = 'https://photofixall.com/wp-content/uploads/2026/10/';
const scikit = 'https://raw.githubusercontent.com/scikit-image/scikit-image/v0.25.2/skimage/data/';
const pairs = [
  [
    '01-portrait',
    'photo-retouching',
    'a334462a08d41e99f91066d5fea42b27387695c994b70cb5bba400d52794f247',
    '77b479e00951ca4220f7b49e6c63e2c2b0c10cd6d323c5a628608654a77f0fd8',
  ],
  [
    '02-estate',
    'real-estate-photo-editing',
    '5c0c9ea5c59f772c8c730b472237f36ee305539b246be601c6d75191206ae9e0',
    '74a2cfd89f5d6c84ae5cf39874401fd20ba47e662d2dbd8d2909199a2f622b04',
  ],
  [
    '03-wedding',
    'wedding-photo-editing',
    '05083a2138cf556bb58084cc185b88d2316fece1f5c0e4a21a87b45649ef02a2',
    'f9eddd29cdf6cae9d8967b038b133616b7be505e48297ed42ca98296cfcc632a',
  ],
];

async function asset(directory, source, name, expected) {
  assert.ok(directory, 'Download the pinned files into PAINT_W07_ASSETS: ' + source + name);
  const bytes = await readFile(join(directory, name));
  assert.equal(hash(bytes), expected, name + ' source SHA-256');
  return bytes;
}

const normalized = (sharp, bytes) =>
  sharp(bytes)
    .autoOrient()
    .resize(480, 480, { fit: 'inside', withoutEnlargement: true })
    .toColourspace('srgb')
    .removeAlpha();

function encode(value) {
  return Math.round(255 * (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055));
}

async function heldOutCamera(sharp, directory) {
  const raw = await asset(
    directory,
    scikit,
    'camera.png',
    'b0793d2adda0fa6ae899c03989482bff9a42d3d5690fc7e3648f2795d730c23a',
  );
  const reference = await normalized(sharp, raw).png().toBuffer();
  const { data, info } = await sharp(reference).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const dim = data.map((byte) => encode(linear(byte) * 0.57));
  const input = await sharp(dim, { raw: { width, height, channels } }).png().toBuffer();
  return ['04-holdout-camera', input, reference];
}

export async function professionalPhotographyFixtures(sharp, output, directory) {
  const scenes = await Promise.all(
    pairs.map(async ([name, file, beforeHash, afterHash]) => {
      const raw = await Promise.all([
        asset(directory, studio, file + '-before.webp', beforeHash),
        asset(directory, studio, file + '-after.webp', afterHash),
      ]);
      const images = await Promise.all(raw.map((bytes) => normalized(sharp, bytes).png().toBuffer()));
      return [name, ...images];
    }),
  );
  scenes.push(await heldOutCamera(sharp, directory));
  return Promise.all(
    scenes.map(async ([name, input, reference]) => {
      const { width, height } = await sharp(input).metadata();
      const edited = await sharp(reference).metadata();
      assert.equal(width, edited.width, name + ' matching reference width');
      assert.equal(height, edited.height, name + ' matching reference height');
      await writeFile(join(output, name + '-reference.png'), reference);
      return { name, input, reference, width, height };
    }),
  );
}
