import assert from 'node:assert/strict';
import { openCorrectionAnalysisFixture } from './paint-browser-correction-analysis-fixture.mjs';

export async function verifyCorrectionScopes(browser, url, axe) {
  const { page, dialog, audit } = await openCorrectionAnalysisFixture(browser, url, axe);
  try {
    await dialog
      .locator('summary')
      .filter({ hasText: /^Scopes$/ })
      .click();
    assert.equal(await dialog.getByRole('button', { name: 'Measure full resolution', exact: true }).count(), 1);
    const red = dialog.getByRole('figure', { name: 'Red · Histogram', exact: true });
    const initial = 'P05 / P50 / P95: 140 / 140 / 255';
    await red.getByText(initial, { exact: true }).waitFor();
    await page.waitForFunction(() => document.documentElement.dataset.scopeWorkerReply === 'true');
    assert.equal(await dialog.getByRole('img', { name: 'Waveform', exact: true }).count(), 1);
    assert.equal(await dialog.getByRole('img', { name: 'Red · RGB parade', exact: true }).count(), 1);
    assert.equal(await dialog.getByRole('img', { name: 'Vectorscope', exact: true }).count(), 1);
    assert.equal(await dialog.getByText('Clipping detected in the preview.', { exact: true }).isVisible(), true);
    await audit('Open live scopes');
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    await exposure.fill('0.3');
    await exposure.fill('0.8');
    await exposure.fill('1');
    await exposure.blur();
    await page.waitForFunction(() => {
      const text = document.querySelector('figure[aria-label="Red · Histogram"] small:last-child')?.textContent;
      const median = Number(text?.split(': ')[1]?.split(' / ')[1]);
      return median >= 191 && median <= 193;
    });
    await audit('Scopes reflect newest adjustment');
    const compare = dialog.getByLabel('Scope comparison', { exact: true });
    await compare.selectOption('before');
    await red.getByText(initial, { exact: true }).waitFor();
    await audit('Scopes compare original');
    await compare.selectOption('after');
    await page.waitForFunction(() => {
      const text = document.querySelector('figure[aria-label="Red · Histogram"] small:last-child')?.textContent;
      return !!text && !text.includes('140 / 140');
    });
    await audit('Scopes compare corrected preview');
    await dialog
      .locator('summary')
      .filter({ hasText: /^Scopes$/ })
      .click();
    await red.waitFor({ state: 'detached' });
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    console.log('Live scopes: actual worker reply, latest preview, comparison, clipping and accessibility passed');
  } finally {
    await page.close();
  }
}

export async function verifyCorrectionScopeFallback(browser, url, axe) {
  const { page, dialog, audit } = await openCorrectionAnalysisFixture(browser, url, axe, true, undefined, (page) =>
    page.evaluate(async () => {
      const { getPaintPort } = await import('/paint/modules/paint-port-registry.js');
      const port = getPaintPort(document, 'color-correction');
      const open = port.open.bind(port);
      port.open = async (...args) => {
        const result = await open(...args);
        if (result.ok) delete result.session.fullScope;
        return result;
      };
    }),
  );
  try {
    await dialog
      .locator('summary')
      .filter({ hasText: /^Scopes$/ })
      .click();
    await dialog
      .getByRole('figure', { name: 'Red · Histogram', exact: true })
      .getByText('P05 / P50 / P95: 140 / 140 / 255', { exact: true })
      .waitFor();
    assert.notEqual(await page.locator('html').getAttribute('data-scope-worker-reply'), 'true');
    assert.equal(await dialog.getByRole('button', { name: 'Measure full resolution', exact: true }).count(), 0);
    await audit('Scope worker fallback');
    console.log('Scope worker unavailable: bounded CPU fallback and accessibility passed');
  } finally {
    await page.close();
  }
}
