import assert from 'node:assert/strict';

async function assertBusy(page, button) {
  assert.deepEqual(
    await button.evaluate((element) => ({
      disabled: element.disabled,
      busy: element.getAttribute('aria-busy'),
      label: element.textContent,
      status: document.getElementById('windows-status').textContent,
    })),
    { disabled: true, busy: 'true', label: 'Copying…', status: 'Copying command…' },
  );
  assert.equal(await page.locator('[data-runner-copy="mac"]').isEnabled(), true);
}

async function assertFallback(page, id) {
  await page.locator(`#${id}-status`).filter({ hasText: 'Clipboard unavailable' }).waitFor({ timeout: 3000 });
  const button = page.locator(`[data-runner-copy="${id}"]`);
  assert.equal(await button.isEnabled(), true);
  assert.equal(await button.getAttribute('aria-busy'), null);
  assert.equal(await button.innerText(), 'Copy command');
  assert.equal(await page.evaluate(() => getSelection().toString()), await page.locator(`#${id}-command`).innerText());
}

async function copyAgain(page, button) {
  await page.evaluate(() => {
    navigator.clipboard.writeText = window.runnerOriginalCopy;
  });
  await button.focus();
  await page.keyboard.press('Enter');
  await page.locator('#windows-status').filter({ hasText: 'Copied.' }).waitFor();
  assert.equal(await button.isEnabled(), true);
  assert.equal(await button.getAttribute('aria-busy'), null);
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    await page.locator('#windows-command').innerText(),
  );
}

export async function checkClipboardFailures(page) {
  const button = page.locator('[data-runner-copy="windows"]');
  await page.evaluate(() => {
    window.runnerOriginalCopy = navigator.clipboard.writeText.bind(navigator.clipboard);
    navigator.clipboard.writeText = () => new Promise(() => {});
  });
  await button.click();
  await assertBusy(page, button);
  await assertFallback(page, 'windows');
  await copyAgain(page, button);
  for (const outcome of ['resolve', 'reject']) {
    await page.evaluate(() => {
      navigator.clipboard.writeText = () =>
        new Promise((resolve, reject) => {
          window.runnerSettleCopy = (result) => (result === 'resolve' ? resolve() : reject(new Error('late denial')));
        });
    });
    await button.click();
    await assertBusy(page, button);
    await assertFallback(page, 'windows');
    if (outcome === 'reject') await copyAgain(page, button);
    await page.evaluate((result) => window.runnerSettleCopy(result), outcome);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
    assert.match(
      await page.locator('#windows-status').innerText(),
      outcome === 'resolve' ? /Clipboard unavailable/ : /^Copied\./,
    );
    if (outcome === 'resolve') await copyAgain(page, button);
  }
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new Error('denied');
    };
  });
  await page.locator('[data-runner-copy="mac"]').click();
  await assertFallback(page, 'mac');
  await page.evaluate(() => {
    navigator.clipboard.writeText = window.runnerOriginalCopy;
  });
}
