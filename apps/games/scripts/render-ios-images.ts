// Draws the iOS app icon and launch splash from the games logo. Run it after a change to the logo: pnpm icons
// App Store Connect refuses a 1024 icon with an alpha channel, so each PNG here is written as plain RGB.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { Resvg } from '@resvg/resvg-js';
import { kineticIcon, kineticSplash } from './kinetic-ios-art.ts';

const ASSETS = 'ios/App/App/Assets.xcassets';

// The same mark as the web icons, edge to edge: iOS rounds the corners itself.
const icon = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#5b3df5"/>
  <path d="M14 44c6-14 12-22 18-22s6 10 12 10 6-8 8-12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
  <circle cx="48" cy="46" r="6" fill="#ffd166"/>
</svg>`;

// The launch screen fills the page colour and shows the logo in the middle.
const splash = `
<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732" viewBox="0 0 2732 2732">
  <rect width="2732" height="2732" fill="#f6f4ff"/>
  <g transform="translate(1166 1166) scale(6.25)">
    <rect width="64" height="64" rx="14" fill="#5b3df5"/>
    <path d="M14 44c6-14 12-22 18-22s6 10 12 10 6-8 8-12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <circle cx="48" cy="46" r="6" fill="#ffd166"/>
  </g>
</svg>`;

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, crc]);
}

/** Renders the SVG and drops the alpha channel. Each pixel is opaque, so the colours stay as drawn. */
function rgbPng(svg: string): Buffer {
  const image = new Resvg(svg).render();
  const { width, height, pixels } = image;
  const rows = Buffer.alloc(height * (width * 3 + 1));
  for (let y = 0; y < height; y++) {
    const row = y * (width * 3 + 1);
    for (let x = 0; x < width; x++) {
      const from = (y * width + x) * 4;
      rows.set(pixels.subarray(from, from + 3), row + 1 + x * 3);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    signature,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const kinetic = process.argv[2] === 'kinetic';
writeFileSync(`${ASSETS}/AppIcon.appiconset/AppIcon-512@2x.png`, rgbPng(kinetic ? kineticIcon : icon));
const launch = rgbPng(kinetic ? kineticSplash : splash);
for (const name of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png'])
  writeFileSync(`${ASSETS}/Splash.imageset/${name}`, launch);
