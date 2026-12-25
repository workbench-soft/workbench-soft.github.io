import assert from 'node:assert/strict';
import type { Locator } from 'playwright';
import { V2_COUNT } from '../src/shared/machine-v2-id.ts';
import { campaignMax } from '../src/kinetic/campaign-navigation.ts';

export async function generatedCampaignSmoke(dialog: Locator) {
  const series = dialog.getByLabel('Generated series', { exact: true });
  const number = dialog.getByLabel('Generated mission number', { exact: true });
  await series.waitFor();
  assert.deepEqual(
    await series.locator('option').evaluateAll((options) => options.map((option) => option.getAttribute('value'))),
    ['training', 'remix', 'power', 'v2', 'v3'],
  );
  assert.equal(await series.inputValue(), 'training');
  await number.fill('999999999998');
  assert.equal(await number.evaluate((input: HTMLInputElement) => input.validity.rangeOverflow), true);
  await series.selectOption('v2');
  assert.equal(await number.getAttribute('max'), String(V2_COUNT));
  await number.fill(String(V2_COUNT + 1));
  assert.equal(await number.evaluate((input: HTMLInputElement) => input.validity.rangeOverflow), true);
  await number.fill('101');
  assert.equal(await number.evaluate((input: HTMLInputElement) => input.validity.valid), true);
  assert.equal(await dialog.getByRole('button', { name: 'Open generated mission', exact: true }).isEnabled(), true);
  await series.selectOption('training');
  await number.fill('1');
  assert.equal(await number.getAttribute('max'), String(campaignMax('training')));
}
