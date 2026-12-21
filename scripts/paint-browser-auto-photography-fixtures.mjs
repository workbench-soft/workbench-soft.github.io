import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const scikit = 'https://raw.githubusercontent.com/scikit-image/scikit-image/v0.25.2/skimage/data/';
const assets = {
  'astronaut.png': [scikit + 'astronaut.png', '88431cd9653ccd539741b555fb0a46b61558b301d4110412b5bc28b5e3ea6cb5'],
  'chelsea.png': [scikit + 'chelsea.png', '596aa1e7cb875eb79f437e310381d26b338a81c2da23439704a73c4651e8c4bb'],
  'coffee.png': [scikit + 'coffee.png', 'cc02f8ca188b167c775a7101b5d767d1e71792cf762c33d6fa15a4599b5a8de7'],
  'jemison.jpg': [
    'https://images-assets.nasa.gov/image/S92-40463/S92-40463~orig.jpg',
    '7f9c8203cbf9e1304e30eedc2577d245818790f74cb817c45b17fecf7f188776',
  ],
  'rocket.jpg': [scikit + 'rocket.jpg', 'c2dd0de7c538df8d111e479619b129464d0269d0ae5fd18ca91d33a7fdfea95c'],
  'yosemite.jpg': [
    'https://upload.wikimedia.org/wikipedia/commons/4/45/Tunnel_view%2C_Yosemite.jpg',
    '67c3087b3f9e668590d11f7f36c9af15f7a7a1456eac021476b81731d1d9a402',
  ],
};
const art = Buffer.from(`<svg width="480" height="320" xmlns="http://www.w3.org/2000/svg">
<rect width="480" height="320" fill="#063cad"/><rect x="30" y="30" width="215" height="230" fill="#f93b2a"/>
<ellipse cx="300" cy="175" rx="160" ry="120" fill="#f7d907"/><path d="M46 290 220 140 320 310Z" fill="#00bf77"/>
<rect x="35" y="42" width="90" height="9" fill="#feead3"/></svg>`);

export const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const linear = (byte) => {
  const v = byte / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
function srgb(value) {
  const v = Math.min(Math.max(value, 0), 1);
  return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
}
export async function loadPhotographyAsset(name, directory) {
  const [url, expected] = assets[name];
  const bytes = directory ? await readFile(join(directory, name)) : await fetchImage(url);
  assert.equal(hash(bytes), expected, name + ' source SHA-256');
  return bytes;
}
async function fetchImage(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  assert.ok(response.ok, url + ' returned HTTP ' + response.status);
  return Buffer.from(await response.arrayBuffer());
}

export async function photographyFixtures(sharp, output, directory) {
  const decoded = Object.fromEntries(
    await Promise.all(Object.keys(assets).map(async (name) => [name, await loadPhotographyAsset(name, directory)])),
  );
  const gain =
    (amount) =>
    ([r, g, b]) => [r * amount, g * amount, b * amount];
  const grayscale = ([r, g, b]) => Array(3).fill(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const mixed = ([r, g, b], x) => [r * (1.14 - 0.3 * x), g * (0.98 + 0.04 * x), b * (0.83 + 0.32 * x)];
  const highKey = (channels) => channels.map((channel) => 0.42 + 0.56 * channel);
  const scenes = [
    ['01-portrait-daylight', decoded['astronaut.png']],
    ['02-portrait-dim', decoded['jemison.jpg'], gain(0.72)],
    ['03-landscape-underexposed', decoded['yosemite.jpg'], gain(0.57)],
    ['04-warm-interior', decoded['coffee.png']],
    ['05-mixed-illumination', decoded['astronaut.png'], mixed],
    ['06-night-low-key', decoded['rocket.jpg']],
    ['07-intentional-high-key', decoded['yosemite.jpg'], undefined, highKey],
    ['08-neutral-grayscale', decoded['yosemite.jpg'], undefined, grayscale],
    ['09-saturated-artwork', art],
    ['10-dim-pet', decoded['chelsea.png'], gain(0.65)],
  ];
  const fixture = async ([name, bytes, transform, style]) => {
    const {
      data,
      info: { width, height },
    } = await sharp(bytes)
      .autoOrient()
      .resize(480, 480, { fit: 'inside', withoutEnlargement: true })
      .toColourspace('srgb')
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const convert = (buffer, map) => {
      if (!map) return buffer;
      const corrected = Buffer.alloc(buffer.length);
      for (let i = 0; i < buffer.length; i += 3) {
        const rgb = [linear(buffer[i]), linear(buffer[i + 1]), linear(buffer[i + 2])];
        const x = ((i / 3) % width) / (width - 1);
        corrected.set(map(rgb, x).map(srgb), i);
      }
      return corrected;
    };
    const png = (buffer) =>
      sharp(buffer, { raw: { width, height, channels: 3 } })
        .png()
        .toBuffer();
    const prepared = convert(data, style);
    const reference = await png(prepared);
    await writeFile(join(output, name + '-reference.png'), reference);
    return { name, width, height, reference, input: transform ? await png(convert(prepared, transform)) : reference };
  };
  return Promise.all(scenes.map(fixture));
}
