import assert from 'node:assert/strict';
import type { Locator, Page } from 'playwright';
import { publicationFixture } from '../worker/machine-custom-publication-fixture.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { digest } from '../src/shared/machine-mission-rule-digest.ts';
import { customShareCode } from '../src/kinetic/custom-share-address.ts';
import type { CustomShareMode } from '../src/shared/machine-custom-share-mode.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { activateSharing } from './kinetic-custom-acceptance-disclosure.ts';

export const origin = 'http://127.0.0.1:8787';

function jsonFile(name: string, value: unknown) {
  return { name, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(value)) };
}

export async function publishInBrowser(page: Page) {
  await page.bringToFront();
  assert.equal((await page.goto(origin + '/games/kinetic/?resume=1&profiles=1'))?.status(), 200);
  await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await dismissFirstVisitTutorial(page);
  await page.getByRole('button', { name: 'Campaign map' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Explore all levels and settings', exact: true }).click();
  await dialog.getByText('Guest profile and device transfer', { exact: true }).press('Enter');
  await dialog.getByRole('button', { name: 'Create guest profile' }).click();
  await dialog.getByText('0 verified profile completions', { exact: true }).waitFor();
  await dialog.getByRole('tab', { name: 'Custom', exact: true }).click();
  const panel = dialog.getByRole('tabpanel', { name: 'Custom' });
  await panel.getByText('Verify and save a private mission revision', { exact: true }).click();
  const { draft, attempt } = publicationFixture('Browser Catch');
  await panel.getByLabel('Private mission draft file').waitFor({ state: 'visible' });
  await panel.getByLabel('Exported player attempt file').waitFor({ state: 'visible' });
  await panel.getByLabel('Private mission draft file').setInputFiles(jsonFile('draft.json', draft));
  await panel.getByLabel('Exported player attempt file').setInputFiles(jsonFile('attempt.json', attempt));
  await panel.getByRole('button', { name: 'Verify and save to my profile' }).press('Enter');
  await panel.getByText('Verified private revision saved.', { exact: true }).waitFor();
  const revisionId = await digest(playerChallengeFromDraft(draft));
  assert.equal(await panel.getByLabel('Verified private revision ID').inputValue(), revisionId);
  await panel.getByText('Your verified private missions', { exact: true }).click();
  await panel.getByRole('button', { name: 'Load saved revisions' }).press('Enter');
  await panel.getByText('1 verified revision loaded.', { exact: true }).waitFor();
  await panel.getByLabel('Select a saved revision').waitFor({ state: 'visible' });
  assert.equal(await panel.getByLabel('Select a saved revision').inputValue(), revisionId);
  const selected = panel.getByRole('region', { name: 'Selected private revision' });
  await selected.getByRole('heading', { name: 'Browser Catch' }).waitFor();
  const access = selected.getByLabel('Access mode');
  assert.equal(await access.isVisible(), false, 'Sharing starts collapsed');
  const sharing = selected.getByRole('button', { name: 'Manage mission sharing' });
  assert.equal(await sharing.getAttribute('aria-expanded'), 'false');
  await activateSharing(sharing, access, true);
  await selected.getByLabel('Revision to share').waitFor({ state: 'visible' });
  const summaries = panel.locator('.custom-publication-disclosure > summary');
  const toggles = panel.getByRole('button', { name: 'Manage mission sharing' });
  assert.equal(await summaries.count(), 2);
  assert.equal(await toggles.count(), 2);
  for (const disclosure of [...(await summaries.all()), ...(await toggles.all())]) {
    const box = await disclosure.boundingBox();
    assert.ok(box && box.height >= 44, 'Private mission disclosure provides a 44px touch target');
  }
  await activateSharing(sharing, access, false, 'Space');
  await activateSharing(sharing, access, true, 'Enter');
  await accessibilitySmoke([page]);
  await access.waitFor({ state: 'visible' });
  return { selected, revisionId };
}

export async function shareInBrowser(selected: Locator, mode: CustomShareMode) {
  await selected.getByLabel('Access mode').selectOption(mode);
  await selected.getByRole('button', { name: 'Generate or replace ' + mode + ' link' }).press('Enter');
  const ready = selected.getByLabel('Copy this ' + mode + ' link');
  await ready.waitFor();
  const link = await ready.inputValue();
  assert.ok(customShareCode(link, origin), 'The browser issues a valid loopback capability link');
  return link;
}

export async function revokeInBrowser(selected: Locator, mode: CustomShareMode) {
  await selected.getByLabel('Access mode').selectOption(mode);
  await selected.getByRole('button', { name: 'Revoke ' + mode + ' link' }).press('Enter');
  await selected.getByText('Link revoked. Previously downloaded copies remain.', { exact: true }).waitFor();
}
