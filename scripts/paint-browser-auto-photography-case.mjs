import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { hash } from './paint-browser-auto-photography-fixtures.mjs';
import { photoMetrics } from './paint-browser-auto-photography-metrics.mjs';

import { autoPhotographyEditor } from './paint-browser-auto-photography-editor.mjs';

const preview = 'canvas[aria-label="Layer preview: Before / After"]';

export async function verifyAutoPhotograph(page, sharp, output, fixture) {
  const { name, width, height, input, reference } = fixture;
  const { project, dialog, action, control, fields, canvas, rgba, open, download, waitPreview, close } =
    autoPhotographyEditor(page, sharp, fixture);
  await open(project);
  const beforePng = await canvas();
  const before = await rgba(beforePng);
  assert.deepEqual(before, await rgba(input), name + ' imported pixels');
  await page.locator('#colorCorrection').click();
  await waitPreview();
  await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
  await action('Reset all').click();
  const initial = await fields();
  await action('Before').click();
  await action('Professional auto color correction').click();
  await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
  await waitPreview();
  assert.equal(await action('After').getAttribute('aria-pressed'), 'true', name + ' returns to After');
  const changes = Object.entries(await fields()).filter(([label, value]) => initial[label] !== value);
  const expected = await rgba(await canvas(preview));
  assert.deepEqual(await rgba(await canvas()), before, name + ' source during preview');
  const changed = !expected.equals(before);
  if (await action('Apply').isEnabled()) await action('Apply').click();
  else {
    assert.equal(changed, false, name + ' disabled Apply is a no-op');
    await page.keyboard.press('Escape');
  }
  await close();
  const afterPng = await canvas();
  const after = await rgba(afterPng);
  assert.deepEqual(after, expected, name + ' Auto preview/apply');
  if (changed) {
    await page.locator('#undo').click();
    assert.deepEqual(await rgba(await canvas()), before, name + ' undo');
    await page.locator('#redo').click();
    assert.deepEqual(await rgba(await canvas()), after, name + ' redo');
  }
  const saved = JSON.parse((await download('#projectSave')).toString());
  await open(saved);
  assert.deepEqual(await rgba(await canvas()), after, name + ' reopen');
  await page.locator('#save').click();
  assert.deepEqual(await rgba(await download('#exportConfirm')), after, name + ' decoded PNG export');
  if (changed) {
    assert.ok(changes.length > 0, name + ' visible editable control changes');
    await open(project);
    await page.locator('#colorCorrection').click();
    await action('Reset all').click();
    for (const [label, value] of changes) {
      await control(label).fill(value);
      await control(label).blur();
    }
    await waitPreview();
    assert.deepEqual(await rgba(await canvas(preview)), after, name + ' manual preview');
    await action('Apply').click();
    await close();
    assert.deepEqual(await rgba(await canvas()), after, name + ' manual apply');
    const manual = JSON.parse((await download('#projectSave')).toString());
    assert.deepEqual(
      manual.layers[0].colorCorrection?.recipe,
      saved.layers[0].colorCorrection?.recipe,
      name + ' manual recipe',
    );
  }
  await writeFile(join(output, name + '-before.png'), beforePng);
  await writeFile(join(output, name + '-after.png'), afterPng);
  return {
    name,
    width,
    height,
    changed,
    changes,
    beforeSha256: hash(before),
    afterSha256: hash(after),
    ...photoMetrics(before, after, await rgba(reference)),
  };
}
