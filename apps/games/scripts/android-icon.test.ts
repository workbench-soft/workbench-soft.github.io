import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const RES = 'android/app/src/main/res';
const icon = read(`${RES}/drawable/ic_launcher_foreground.xml`);
const logo = read('public/favicon.svg');
const number = (name: string) => Number(icon.match(new RegExp(`android:${name}="([\\d.]+)"`))?.[1]);

describe('Android app icon', () => {
  it('draws the mark and the background of the logo', () => {
    expect(icon).toContain(logo.match(/<path d="([^"]+)"/)![1]);
    const background = read(`${RES}/values/ic_launcher_background.xml`).toLowerCase();
    expect(background).toContain(logo.match(/<rect[^>]*fill="([^"]+)"/)![1]);
  });

  it('keeps the mark inside the 66dp circle that every launcher shape shows', () => {
    // The ends of the stroke and the dot reach furthest from the middle: x, y and radius in the logo.
    for (const [x, y, radius] of [
      [14, 44, 3],
      [32, 22, 3],
      [52, 20, 3],
      [48, 46, 6],
    ]) {
      const dx = number('translateX') + x * number('scaleX') - 54;
      const dy = number('translateY') + y * number('scaleY') - 54;
      expect(Math.hypot(dx, dy) + radius * number('scaleX')).toBeLessThan(33);
    }
  });

  it('gives launchers all three layers', () => {
    for (const name of ['ic_launcher', 'ic_launcher_round'])
      expect(read(`${RES}/mipmap-anydpi-v26/${name}.xml`)).toMatch(/<background[\s\S]*<foreground[\s\S]*<monochrome/);
  });
});
