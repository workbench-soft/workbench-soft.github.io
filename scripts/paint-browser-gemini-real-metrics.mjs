import assert from 'node:assert/strict';

export function measureGeminiRepair(before, after, mask, reference) {
  assert.equal(before.length, mask.length * 4, 'Original RGBA dimensions');
  assert.equal(after.length, before.length, 'Result RGBA dimensions');
  assert.equal(reference.length, before.length, 'Reference RGBA dimensions');
  let selected = 0;
  let outsideChanged = 0;
  let beforeError = 0;
  let afterError = 0;
  let defectPixels = 0;
  let defectBeforeError = 0;
  let defectAfterError = 0;
  for (let pixel = 0; pixel < mask.length; pixel++) {
    const offset = pixel * 4;
    let originalError = 0;
    let resultError = 0;
    let changed = false;
    for (let channel = 0; channel < 4; channel++) {
      const i = offset + channel;
      originalError += Math.abs(before[i] - reference[i]);
      resultError += Math.abs(after[i] - reference[i]);
      changed ||= before[i] !== after[i];
    }
    if (originalError) {
      assert.ok(mask[pixel], 'The entire authored defect must be selected');
      defectPixels++;
      defectBeforeError += originalError;
      defectAfterError += resultError;
    }
    if (mask[pixel]) {
      selected++;
      beforeError += originalError;
      afterError += resultError;
    } else if (changed) outsideChanged++;
  }
  assert.ok(selected > 0 && selected < mask.length, 'Nonempty, bounded selection');
  assert.ok(defectPixels > 0, 'The synthetic source contains a defect');
  return {
    selected,
    outsideChanged,
    defectPixels,
    selectedBeforeMae: beforeError / (selected * 4),
    selectedAfterMae: afterError / (selected * 4),
    defectBeforeMae: defectBeforeError / (defectPixels * 4),
    defectAfterMae: defectAfterError / (defectPixels * 4),
  };
}
