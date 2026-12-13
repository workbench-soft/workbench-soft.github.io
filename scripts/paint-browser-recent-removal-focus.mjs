import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';

async function seedProjects(page) {
  await page.evaluate(
    async (project) => {
      const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
        await import('/paint/modules/recovery-store.js');
      const db = await openRecoveryDatabase();
      try {
        await runRecoveryTransaction(db, 'readwrite', (store) =>
          Promise.all([
            writeRecoveryProject(store, { id: 'focus-first', name: 'First project', updated: 2, project }),
            writeRecoveryProject(store, { id: 'focus-last', name: 'Last project', updated: 1, project }),
          ]),
        );
      } finally {
        db.close();
      }
    },
    await projectAdmissionFixture(page),
  );
}

async function keyboardRemove(page, button, accepted) {
  await button.focus();
  page.once('dialog', (prompt) => (accepted ? prompt.accept() : prompt.dismiss()));
  await page.keyboard.press('Enter');
}

async function expectFocus(page, button) {
  await page.waitForFunction((element) => document.activeElement === element, await button.elementHandle());
  assert.equal(await button.getAttribute('aria-disabled'), 'false');
}

export async function verifyRecentRemovalFocus(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await seedProjects(page);
    const trigger = page.locator('#recentFiles');
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('#recoveryPanel');
    const first = dialog.getByRole('button', { name: 'Remove First project' });
    const last = dialog.getByRole('button', { name: 'Remove Last project' });
    const lastOpen = dialog.getByRole('button', { name: 'Open Last project' });
    await first.waitFor();
    await keyboardRemove(page, first, false);
    await dialog.getByText('Removal cancelled.', { exact: true }).waitFor();
    await expectFocus(page, first);
    await keyboardRemove(page, first, true);
    await first.waitFor({ state: 'detached' });
    await dialog.getByText('Recent project removed.', { exact: true }).waitFor();
    await expectFocus(page, lastOpen);
    await page.keyboard.press('Tab');
    await expectFocus(page, last);
    await keyboardRemove(page, last, true);
    await last.waitFor({ state: 'detached' });
    await expectFocus(page, dialog.locator('#recentClose'));
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.id === 'recentFiles');
    assert.deepEqual(errors, []);
    console.log('Paint Recent keyboard cancellation and deletion retain usable focus through the final row');
  } finally {
    await page.close();
  }
}
