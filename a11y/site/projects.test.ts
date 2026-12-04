import { describe, expect, it } from 'vitest';
import { sitePage } from './browser';
import { projectStates } from './projects';

describe('Public site projects in light mode at 1280px', () => {
  const open = sitePage('light', 1280);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of projectStates(page)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site projects in dark mode at 1280px', () => {
  const open = sitePage('dark', 1280);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of projectStates(page)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site projects in light mode at 390px', () => {
  const open = sitePage('light', 390);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of projectStates(page)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site projects in dark mode at 390px', () => {
  const open = sitePage('dark', 390);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of projectStates(page)) await expect.soft(state).toBeAccessible();
  });
});
