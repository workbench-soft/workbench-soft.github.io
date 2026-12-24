// Reads the party styles and gives the worst contrast of a text color along a gradient.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

type Color = [r: number, g: number, b: number, alpha: number];
export type Rule = { selector: string; dark: boolean; values: Map<string, string> };

/** Each rule of the layout and look folders, in the order the pages load them. */
export function partyRules(dir: string): Rule[] {
  return ['layout', 'look'].flatMap((folder) =>
    readdirSync(join(dir, folder)).flatMap((file) => rules(readFileSync(join(dir, folder, file), 'utf8'))),
  );
}

export function rules(css: string): Rule[] {
  const found: Rule[] = [];
  const media: string[] = [];
  for (const [, open, body, close] of css
    .replaceAll(/\/\*[^]*?\*\//g, '')
    .matchAll(/(@media[^{]*)\{|([^{}]+\{[^{}]*\})|(\})/g)) {
    if (open) media.push(open);
    else if (close) media.pop();
    else {
      const [selector, text] = body.slice(0, -1).split('{');
      const pairs = text.split(';').map((line) => line.split(/:([^]*)/).map((part) => part.trim()));
      const values = new Map(pairs.filter(([name, value]) => name && value).map(([name, value]) => [name, value]));
      const names = selector.replaceAll(/\s+/g, ' ').trim();
      found.push({ selector: names, dark: media.some((query) => query.includes('dark')), values });
    }
  }
  return found;
}

/** Puts the values of the custom properties in place of each var(). */
export function resolve(value: string, vars: Map<string, string>): string {
  return value.replaceAll(/var\((--[\w-]+)[^()]*\)/g, (_, name: string) => {
    const found = vars.get(name);
    if (found === undefined) throw Error(`No value for ${name}`);
    return resolve(found, vars);
  });
}

export function colors(value: string): Color[] {
  return [...value.matchAll(/#([\da-f]{6}|[\da-f]{3})\b|rgb\(([^)]*)\)/gi)].map(([, hex, rgb]) => {
    if (rgb) {
      const [r, g, b, alpha = 100] = rgb.match(/[\d.]+/g)!.map(Number);
      return [r, g, b, alpha / 100];
    }
    const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
    const [r, g, b] = [0, 2, 4].map((at) => Number.parseInt(full.slice(at, at + 2), 16));
    return [r, g, b, 1];
  });
}

const mix = (from: number[], to: number[], part: number) => from.map((value, i) => value + (to[i] - value) * part);

function luminance(color: number[]): number {
  const [r, g, b] = color.map((value) => {
    const part = Math.min(value, 255) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The lowest contrast between the ink and 100 steps of each part of the gradient, at a CSS brightness. */
export function worstContrast(stops: Color[], ink: Color, brightness = 1): number {
  let worst = 21;
  for (let i = 1; i < stops.length; i++)
    for (let step = 0; step <= 100; step++) {
      const back = mix(stops[i - 1].slice(0, 3), stops[i].slice(0, 3), step / 100);
      const front = mix(back, ink.slice(0, 3), ink[3]);
      const [low, high] = [back, front]
        .map((color) => luminance(color.map((v) => v * brightness)))
        .toSorted((a, b) => a - b);
      worst = Math.min(worst, (high + 0.05) / (low + 0.05));
    }
  return worst;
}
