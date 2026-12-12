import { PARTS, type Kind, type Part } from '../src/shared/machine.ts';

export const REFERENCE_WIDTH = 1120;
export const REFERENCE_HEIGHT = 720;
export const REFERENCE_ORIGIN = { x: 80, y: 50 } as const;

// The ten mechanical references in docs/kinetic-art-bible.md, in reading order.
export const REFERENCE_KINDS = [
  'crate',
  'domino',
  'timber',
  'wheel',
  'gearLarge',
  'pulleyLarge',
  'lever',
  'conveyor',
  'andGate',
  'hamster',
] as const satisfies readonly Kind[];

export function referenceParts(): Part[] {
  return REFERENCE_KINDS.map((kind, i) => ({
    kind,
    id: 'reference-' + kind,
    x: 96 + (i % 5) * 192,
    y: 170 + Math.floor(i / 5) * 280,
    a: 0,
  }));
}

/** Compare RGB only, ignoring trivial antialiasing noise and alpha. */
export function changedPixels(before: Uint8ClampedArray, after: Uint8ClampedArray) {
  if (before.length !== after.length || before.length % 4) throw new Error('Mismatched reference images');
  let changed = 0;
  for (let i = 0; i < before.length; i += 4) {
    const distance =
      Math.abs(before[i]! - after[i]!) +
      Math.abs(before[i + 1]! - after[i + 1]!) +
      Math.abs(before[i + 2]! - after[i + 2]!);
    if (distance >= 24) changed++;
  }
  return changed;
}

export function referenceRegion(part: Part) {
  const { w, h } = PARTS[part.kind];
  const width = Math.min(184, Math.ceil(w + 20));
  const height = Math.min(240, Math.ceil(h + 20));
  return {
    x: Math.round(part.x + REFERENCE_ORIGIN.x - width / 2),
    y: Math.round(part.y + REFERENCE_ORIGIN.y - height / 2),
    width,
    height,
  };
}
