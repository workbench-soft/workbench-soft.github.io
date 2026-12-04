import { describe, expect, it } from 'vitest';
import { sitePage } from './browser';
import { contactStates } from './contact';

describe('Public site contact in light mode at 1280px', () => {
  const open = sitePage('light', 1280);
  it('is accessible', async () => {
    const fixture = await open('/', 'pending');
    await expect(fixture.page).toBeAccessible();
    for await (const page of contactStates(open, fixture)) await expect.soft(page).toBeAccessible();
  });
});

describe('Public site contact in dark mode at 1280px', () => {
  const open = sitePage('dark', 1280);
  it('is accessible', async () => {
    const fixture = await open('/', 'pending');
    await expect(fixture.page).toBeAccessible();
    for await (const page of contactStates(open, fixture)) await expect.soft(page).toBeAccessible();
  });
});

describe('Public site contact in light mode at 390px', () => {
  const open = sitePage('light', 390);
  it('is accessible', async () => {
    const fixture = await open('/', 'pending');
    await expect(fixture.page).toBeAccessible();
    for await (const page of contactStates(open, fixture)) await expect.soft(page).toBeAccessible();
  });
});

describe('Public site contact in dark mode at 390px', () => {
  const open = sitePage('dark', 390);
  it('is accessible', async () => {
    const fixture = await open('/', 'pending');
    await expect(fixture.page).toBeAccessible();
    for await (const page of contactStates(open, fixture)) await expect.soft(page).toBeAccessible();
  });
});
