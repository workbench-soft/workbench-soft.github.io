import assert from 'node:assert/strict';
import { join } from 'node:path';

export async function prepareSpotPortrait(sharp, source, point) {
  const { data, info } = await sharp(source)
    .autoOrient()
    .resize(512, 512, { fit: 'inside' })
    .toColourspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const damaged = Buffer.from(data);
  for (let y = point.y - 2; y <= point.y + 2; y++) {
    for (let x = point.x - 2; x <= point.x + 2; x++) {
      const i = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) damaged[i + c] = Math.round(data[i + c] * 0.42);
    }
  }
  const png = (bytes) =>
    sharp(bytes, { raw: { width, height, channels: 4 } })
      .png()
      .toBuffer();
  return { width, height, reference: data, damaged, input: await png(damaged), clean: await png(data) };
}

export function compareSpotPortrait({ width, height, reference, damaged }, repaired, point) {
  assert.equal(repaired.length, reference.length);
  let beforeError = 0;
  let afterError = 0;
  let surroundingError = 0;
  let surroundingChannels = 0;
  let alphaChanges = 0;
  let exteriorChanges = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const distance = Math.max(Math.abs(x - point.x), Math.abs(y - point.y));
      if (repaired[i + 3] !== reference[i + 3]) alphaChanges++;
      if (distance > 9 && repaired.readUInt32LE(i) !== reference.readUInt32LE(i)) exteriorChanges++;
      if (distance > 9) continue;
      for (let c = 0; c < 3; c++) {
        const error = Math.abs(repaired[i + c] - reference[i + c]);
        if (distance <= 2) {
          beforeError += Math.abs(damaged[i + c] - reference[i + c]);
          afterError += error;
        } else {
          surroundingError += error;
          surroundingChannels++;
        }
      }
    }
  }
  assert.equal(exteriorChanges, 0, 'Every pixel outside the brush neighborhood remains exact');
  assert.equal(alphaChanges, 0, 'Alpha stays exact');
  const surroundingMae = surroundingError / surroundingChannels;
  return { beforeMae: beforeError / 75, afterMae: afterError / 75, surroundingMae, alphaChanges, exteriorChanges };
}

export async function writeSpotPortraitCrops(sharp, output, name, point, fixture, png) {
  for (const [state, bytes] of [
    ['reference', fixture.clean],
    ['before', fixture.input],
    ['after', png],
  ]) {
    await sharp(bytes)
      .extract({ left: point.x - 32, top: point.y - 32, width: 64, height: 64 })
      .resize(256, 256, { kernel: 'nearest' })
      .png()
      .toFile(join(output, `${name}-${state}.png`));
  }
}
