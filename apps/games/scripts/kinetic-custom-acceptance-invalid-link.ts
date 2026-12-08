import assert from 'node:assert/strict';
import type { Page, Request } from 'playwright';
import { origin } from './kinetic-custom-acceptance-browser-owner.ts';

export async function verifyInvalidLink(page: Page) {
  const requests: Request[] = [];
  const onRequest = (request: Request) => {
    if (new URL(request.url()).pathname.endsWith('/custom-shared-read')) requests.push(request);
  };
  page.on('request', onRequest);
  try {
    await page.goto(origin + '/games/kinetic-shared/#mission=invalid');
    await page.getByText('Enter a valid mission link or access code.', { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => location.hash), '');
    assert.equal(await page.getByLabel('Mission access link or code').inputValue(), '');
    assert.equal(await page.getByRole('button', { name: 'Open shared mission' }).isDisabled(), true);
    assert.equal(requests.length, 0);
  } finally {
    page.off('request', onRequest);
  }
}
