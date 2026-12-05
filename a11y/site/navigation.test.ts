import { describe, expect, it } from 'vitest';
import { sitePage } from './browser';
import { navigationStates } from './navigation';

describe('Public site navigation in light mode at 1280px', () => {
  const open = sitePage('light', 1280);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of navigationStates(page)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site navigation in dark mode at 1280px', () => {
  const open = sitePage('dark', 1280);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of navigationStates(page)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site navigation in light mode at 390px', () => {
  const open = sitePage('light', 390);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of navigationStates(page)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site navigation in dark mode at 390px', () => {
  const open = sitePage('dark', 390);
  it('is accessible', async () => {
    const { page } = await open();
    await expect(page).toBeAccessible();
    for await (const state of navigationStates(page)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site navigation in light mode at 520px', () => {
  const open = sitePage('light', 520);
  it('is accessible', async () => {
    const { page } = await open('/es/');
    await expect(page).toBeAccessible();
    for await (const state of navigationStates(page)) await expect.soft(state).toBeAccessible();
  });
});

describe('Public site navigation in dark mode at 520px', () => {
  const open = sitePage('dark', 520);
  it('is accessible', async () => {
    const { page } = await open('/es/');
    await expect(page).toBeAccessible();
    for await (const state of navigationStates(page)) await expect.soft(state).toBeAccessible();
  });
});
