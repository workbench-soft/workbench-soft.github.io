import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { decodePersonalCredit } from '../src/kinetic/personal-credit-client.ts';
import { roomEndpoint } from '../src/kinetic/room-address.ts';
import { v2Seed } from '../src/shared/machine-v2-id.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';

export function waitForV2Mission(page: Page, level: number) {
  return page.waitForFunction(
    (prefix) => document.getElementById('current-mission')?.textContent?.startsWith(prefix),
    'V2 · ' + v2Seed(level) + ' / ',
  );
}

export async function v2Saved(page: Page) {
  await openPanel(page, 'inspector');
  await page.locator('#save-status[data-status="saved"]').waitFor();
}

// Arm before the action; a rendered room snapshot can precede its credit refresh.
export async function v2Credits(pages: Page[], action: () => Promise<unknown>) {
  const responses = pages.map(async (page) => {
    const address = new URL(page.url());
    const room = address.searchParams.get('room') ?? '';
    assert.match(room, /^(p-)?[a-f0-9]{24}$/);
    const endpoint = new URL(roomEndpoint(room) + '/credits', address).href;
    const response = await page.waitForResponse(
      (candidate) => candidate.url() === endpoint && candidate.request().method() === 'POST',
    );
    assert.equal(response.status(), 200, 'Personal credit refresh succeeds before navigation');
    assert.equal(await response.finished(), null, 'Personal credit response body completes before navigation');
    const body = await response.json();
    assert.match(body.participantId, /^[a-f0-9-]{36}$/);
    decodePersonalCredit(body, body.participantId);
  });
  await Promise.all([...responses, action()]);
}
