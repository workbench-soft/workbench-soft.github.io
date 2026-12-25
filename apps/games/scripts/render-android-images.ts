// Draws the Android icons of phones before Android 8 from the games logo. Run it after a change to the logo: pnpm icons
// Newer phones draw drawable/ic_launcher_foreground.xml, and scripts/android-icon.test.ts keeps its mark the same.
import { readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const RES = 'android/app/src/main/res';
const SIZES = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };

const square = readFileSync('public/favicon.svg', 'utf8');
// The corners of the mark come close to a circle, so the round icon draws it a little smaller.
const mark = square.replace(/^[\s\S]*?<rect[^>]*\/>/, '').replace('</svg>', '');
const round = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="32" fill="#5b3df5"/>
  <g transform="translate(4.3 4.8) scale(0.85)">${mark}</g>
</svg>`;

for (const [density, size] of Object.entries(SIZES)) {
  for (const [name, svg] of Object.entries({ ic_launcher: square, ic_launcher_round: round })) {
    const png = new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
    writeFileSync(`${RES}/mipmap-${density}/${name}.png`, png);
  }
}
