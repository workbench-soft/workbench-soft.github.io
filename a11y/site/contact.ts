import { expect } from 'vitest';
import type { Page } from 'playwright';
import { email } from '../../src/data/studio';
import type { sitePage } from './browser';

type Open = ReturnType<typeof sitePage>;
type Fixture = Awaited<ReturnType<Open>>;
async function fill(page: Page) {
  await page.locator('#order [name=message]').fill('This is an isolated accessibility fixture.');
  await page.locator('#order [name=email]').fill('audit@example.test');
  await page.locator('#order [name=name]').fill('Accessibility audit');
}

export async function* contactStates(open: Open, initial: Fixture) {
  const { page, boundary } = initial;
  const send = page.locator('#order [type=submit]');
  await send.click();
  expect(await page.locator('#order').evaluate((form) => (form as HTMLFormElement).checkValidity())).toBe(false);
  expect(boundary.requests).toHaveLength(0);
  yield page;
  await fill(page);
  yield page;
  await page.locator('#order [name=message]').press('Control+Enter');
  await expect.poll(() => boundary.requests.length).toBe(1);
  expect(await send.isDisabled()).toBe(true);
  yield page;
  boundary.release();
  await page.locator('#order .ok').waitFor();
  expect(await send.isEnabled()).toBe(true);
  expect(await page.locator('#order [name=email]').inputValue()).toBe('');
  yield page;
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('#copy').click();
  await expect
    .poll(() => page.locator('#copy').textContent())
    .toBe(await page.locator('#copy').getAttribute('data-copied'));
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email);
  yield page;
  for (const reply of ['rejected', 'malformed'] as const) {
    const failed = await open('/', reply);
    await fill(failed.page);
    await failed.page.locator('#order [type=submit]').click();
    await failed.page.locator('#order .err').waitFor();
    expect(failed.boundary.requests).toHaveLength(1);
    expect(await failed.page.locator('#order [type=submit]').isEnabled()).toBe(true);
    expect(await failed.page.locator('#order [name=email]').inputValue()).toBe('audit@example.test');
    yield failed.page;
  }
}
