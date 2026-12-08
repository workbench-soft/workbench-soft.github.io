import assert from 'node:assert/strict';
import type { Locator, Page } from 'playwright';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { origin } from './kinetic-custom-acceptance-browser-owner.ts';

async function write(page: Page, button: Locator, action: string, status: number) {
  const endpoint = origin + '/games/profile/kinetic/community-' + action;
  const response = page.waitForResponse((value) => value.url() === endpoint && value.request().method() === 'POST');
  await button.and(page.locator(':enabled')).press('Enter');
  const result = await response;
  assert.equal(result.status(), status, 'Expected community ' + action + ' response');
  assert.equal(await result.headerValue('cache-control'), 'no-store');
}

export async function submitInBrowser(page: Page, selected: Locator) {
  const summary = selected.getByText('Publish to community', { exact: true });
  await summary.press('Enter');
  const panel = selected.locator('details').filter({ has: summary });
  await panel.getByRole('button', { name: 'Check community status' }).click();
  await panel.getByText('Community status: Private — not submitted', { exact: true }).waitFor();
  const submit = panel.getByRole('button', { name: 'Submit for community review' });
  assert.equal(await submit.isDisabled(), true, 'Explicit public consent is required');
  await accessibilitySmoke([page]);
  const consent = panel.getByRole('checkbox', { name: 'I reviewed the public text and want to submit this revision.' });
  await consent.press('Space');
  await write(page, submit, 'submit', 201);
  await panel.getByText('Community status: Awaiting moderator review', { exact: true }).waitFor();
  return panel;
}

export async function moderateInBrowser(page: Page, panel: Locator, reported = false) {
  const summary = panel.getByText('Community moderation', { exact: true });
  const section = panel.locator('details').filter({ has: summary });
  if (!(await summary.evaluate((node) => node.parentElement?.hasAttribute('open')))) await summary.press('Enter');
  await section.getByRole('button', { name: 'Refresh review queue' }).click();
  await section.getByRole('button', { name: 'Inspect Browser Catch' }).click();
  const review = section.getByRole('region', { name: 'Inspect mission for moderation' });
  await review.getByRole('heading', { name: 'Browser Catch' }).waitFor();
  await review.getByText(reported ? 'Other safety concern (1)' : 'No reports.', { exact: true }).waitFor();
  const approve = review.getByRole('button', { name: 'Approve for community' });
  assert.equal(await approve.isDisabled(), true, 'Review requires explicit confirmation');
  assert.equal(await review.getByText('Private hint', { exact: true }).count(), 0);
  await accessibilitySmoke([page]);
  await review.getByRole('checkbox').press('Space');
  await write(page, approve, 'decide', 200);
  await section.getByText('Mission approved for the community catalog.', { exact: true }).waitFor();
  await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Community moderation');
}

export async function withdrawInBrowser(page: Page, panel: Locator) {
  await panel.getByRole('button', { name: 'Refresh community status' }).click();
  await panel.getByText('Community status: Approved — visible in community', { exact: true }).waitFor();
  const withdraw = panel.getByRole('button', { name: 'Withdraw community listing' });
  assert.equal(await withdraw.isDisabled(), true, 'Withdrawal requires confirmation');
  await panel.getByRole('checkbox', { name: 'Confirm withdrawal of this listing.' }).press('Space');
  await write(page, withdraw, 'withdraw', 200);
  await panel.getByText('Community status: Withdrawn — not public', { exact: true }).waitFor();
  await accessibilitySmoke([page]);
}
