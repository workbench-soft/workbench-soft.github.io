import { describe, expect, it } from 'vitest';
import { paintPage } from './browser';
import { toolStates } from './tools';
import { dialogStates } from './dialogs';

describe('Paint in light mode', () => {
  const open = paintPage('light');
  it('is accessible', async () => {
    const page = await open();
    await expect(page).toBeAccessible();
    for await (const state of toolStates(page)) await expect.soft(state.page, state.label).toBeAccessible();
    for await (const state of dialogStates(page)) await expect.soft(state.page, state.label).toBeAccessible();
  });
});

describe('Paint in dark mode', () => {
  const open = paintPage('dark');
  it('is accessible', async () => {
    const page = await open();
    await expect(page).toBeAccessible();
    for await (const state of toolStates(page)) await expect.soft(state.page, state.label).toBeAccessible();
    for await (const state of dialogStates(page)) await expect.soft(state.page, state.label).toBeAccessible();
  });
});

describe('Paint in light mode at narrow width', () => {
  const open = paintPage('light', 390);
  it('is accessible', async () => {
    const page = await open();
    await expect(page).toBeAccessible();
    for await (const state of dialogStates(page)) await expect.soft(state.page, state.label).toBeAccessible();
  });
});

describe('Paint in dark mode at narrow width', () => {
  const open = paintPage('dark', 390);
  it('is accessible', async () => {
    const page = await open();
    await expect(page).toBeAccessible();
    for await (const state of dialogStates(page)) await expect.soft(state.page, state.label).toBeAccessible();
  });
});
