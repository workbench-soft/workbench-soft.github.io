import { describe, expect, it } from 'vitest';
import { sitePage } from './browser';
import { siteRoutes } from './routes';

describe('Public site routes in light mode at 1280px', () => {
  const open = sitePage('light', 1280);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of siteRoutes(open)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site routes in dark mode at 1280px', () => {
  const open = sitePage('dark', 1280);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of siteRoutes(open)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site routes in light mode at 390px', () => {
  const open = sitePage('light', 390);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of siteRoutes(open)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site routes in dark mode at 390px', () => {
  const open = sitePage('dark', 390);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of siteRoutes(open)) await expect.soft(state).toBeAccessible();
  });
});
