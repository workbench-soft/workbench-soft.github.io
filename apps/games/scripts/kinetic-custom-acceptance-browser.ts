import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, type Page } from 'playwright';
import { customShareLink } from '../src/kinetic/custom-share-address.ts';
import { parsePrivateMission } from '../src/shared/machine-custom-draft-import.ts';
import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { parsePlayerSession, createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import type { Profile } from './kinetic-profile-acceptance-http.ts';

const origin = 'http://127.0.0.1:8787';
const endpoint = origin + '/games/profile/kinetic/custom-shared-read';

async function openShared(page: Page, code: string) {
  let requests = 0;
  page.on('request', (request) => {
    if (request.url() === endpoint) requests++;
  });
  assert.equal((await page.goto(customShareLink(origin, code)))?.status(), 200);
  await page.waitForFunction(() => !location.hash);
  const open = page.getByRole('button', { name: 'Open shared mission', exact: true });
  await open.and(page.locator(':enabled')).waitFor();
  assert.equal((await page.getByLabel('Mission access link or code').inputValue()) === code, true);
  assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex, nofollow');
  assert.equal(await page.locator('meta[name="referrer"]').getAttribute('content'), 'no-referrer');
  await accessibilitySmoke([page]);
  assert.equal(requests, 0, 'No capability request before explicit opening');
  const response = page.waitForResponse((value) => value.url() === endpoint);
  await open.press('Enter');
  const loaded = await response;
  assert.equal(loaded.status(), 200);
  assert.equal(loaded.request().method(), 'POST');
  assert.equal(await loaded.request().headerValue('cookie'), null, 'Guest read omits authenticated cookies');
  assert.equal(await loaded.request().headerValue('referer'), null);
  await page.getByRole('heading', { name: 'Catch', exact: true }).waitFor();
  await page.waitForFunction(() => document.activeElement?.textContent === 'Catch');
  assert.equal(requests, 1);
  await accessibilitySmoke([page]);
}

async function buildAndSolve(page: Page) {
  await page.getByLabel('Part type').selectOption('beam');
  await page.getByLabel('Part X (px)').fill('480');
  await page.getByLabel('Part Y (px)').fill('300');
  await page.getByRole('button', { name: 'Add part', exact: true }).press('Enter');
  await page.getByText(/Parts used: 1 \/ 1/).waitFor();
  await page.getByRole('button', { name: 'Test construction', exact: true }).press('Enter');
  await page.getByText(/^Solved locally in \d+ ticks!$/).waitFor();
  await page.getByText('Recovery saved on this device.', { exact: true }).waitFor();
  await accessibilitySmoke([page]);
}

async function exportedFile(page: Page, name: string) {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name, exact: true }).press('Enter');
  return readFile(await (await pending).path(), 'utf8');
}

export async function browserRemix(codes: { viewer: string; player: string; editor: string }, recipient: Profile) {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const viewport = { width: 390, height: 844 };
    const context = await browser.newContext({ viewport, extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.6' } });
    const viewer = await context.newPage();
    await openShared(viewer, codes.viewer);
    await viewer.getByText('Viewer access · Read-only mission', { exact: true }).waitFor();
    assert.equal(await viewer.getByRole('button', { name: /Test construction|Save attempt checkpoint|Create private remix draft/ }).count(), 0);
    await viewer.close();

    const player = await context.newPage();
    await openShared(player, codes.player);
    assert.equal(await player.getByRole('button', { name: 'Create private remix draft' }).count(), 0);
    await buildAndSolve(player);
    await context.close();

    const editorContext = await browser.newContext({ viewport, extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.7' } });
    await editorContext.addCookies([{
      name: 'kinetic_profile_v1', value: recipient.credential.slice('kinetic_profile_v1='.length),
      domain: '127.0.0.1', path: '/games/', httpOnly: true, secure: true, sameSite: 'Strict',
    }]);
    const editor = await editorContext.newPage();
    await openShared(editor, codes.editor);
    await buildAndSolve(editor);
    const source = parsePlayerSession(await exportedFile(editor, 'Export attempt file'));
    await editor.getByRole('button', { name: 'Create private remix draft', exact: true }).press('Enter');
    await editor.getByRole('heading', { name: 'Private mission draft' }).waitFor();
    assert.equal(await editor.getByLabel('Optional hint').inputValue(), '');
    await accessibilitySmoke([editor]);
    const { design, options } = parsePrivateMission(await exportedFile(editor, 'Export private draft'));
    const draft = createCustomDraft(design, options);
    return { schemaVersion: 1, draft, attempt: createPlayerAttempt(playerChallengeFromDraft(draft), source.placed) };
  } finally {
    await browser.close();
  }
}
