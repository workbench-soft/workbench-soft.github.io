import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Page } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { latest, watchGroup, type GroupWatch } from './kinetic-group-observer.ts';

export type TutorialWatch = GroupWatch & { signals: Set<string> };

export function watchTutorial(page: Page): TutorialWatch {
  const watch = { ...watchGroup(page), signals: new Set<string>() };
  page.on('websocket', (socket) =>
    socket.on('framereceived', ({ payload }) => {
      const message = JSON.parse(String(payload));
      if (message.t === 'state' || message.t === 'frame')
        watch.signals = new Set((message.signals ?? []).filter((value: unknown) => typeof value === 'string'));
    }),
  );
  return watch;
}

export async function tutorialStep(page: Page, id: string) {
  await page.locator('#tutorial-guide[data-step="' + id + '"]').waitFor({ state: 'visible' });
}

export async function tutorialNext(page: Page, id: string, following: string) {
  await tutorialStep(page, id);
  await page.waitForFunction(() => !(document.getElementById('tutorial-next') as HTMLButtonElement)?.disabled);
  await page.locator('#tutorial-next').click();
  await tutorialStep(page, following);
  await tutorialHeadingFocused(page);
}

export async function tutorialHeadingFocused(page: Page) {
  await page.waitForFunction(() => document.activeElement?.id === 'tutorial-step-title');
  assert.equal(await page.locator('#tutorial-step-title').getAttribute('tabindex'), '-1');
}

export async function tutorialSaved(page: Page) {
  await page.waitForFunction(() => document.getElementById('save-status')?.textContent?.includes('confirmed'));
}

export async function openTutorialHelp(page: Page) {
  await page.locator('#tutorial-help').click();
  await page.locator('.starter-mode-grid [data-mode="learn"]').waitFor({ state: 'visible' });
  await page.locator('.starter-example-grid button').first().waitFor({ state: 'visible' });
  const guide = page.locator('.starter-guide-options');
  if ((await guide.getAttribute('open')) === null) await guide.locator('summary').click();
  await page.locator('#tutorial-start').waitFor({ state: 'visible' });
  await page.locator('#tutorial-language').selectOption('en');
}

export async function startTutorial(page: Page, watch: GroupWatch) {
  const original = page.url();
  const before = structuredClone(latest(watch).design);
  await openTutorialHelp(page);
  await page.locator('#tutorial-start').click();
  await page.waitForURL((url) => url.href !== original && url.searchParams.get('room')?.startsWith('p-') === true);
  await connected(page);
  await tutorialStep(page, 'inventory');
  await until(() => latest(watch).design.parts.some((part) => part.id === 'tutorial-switch'), 'Starter arrived');
  assert.equal(
    latest(watch).design.parts.some((part) => part.kind === 'beam' || part.kind === 'ball'),
    false,
  );
  return { original, before };
}

export async function tutorialShot(page: Page, name: string) {
  const directory = process.env.KINETIC_SCREENSHOT_DIR ?? tmpdir();
  await mkdir(directory, { recursive: true });
  await page.screenshot({
    path: join(directory, 'w11-tutorial-' + name + '.png'),
    mask: [page.getByLabel('Invitation link', { exact: true })],
    timeout: 5000,
  });
}
