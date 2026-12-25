import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { viewport } from './kinetic-ios-interruptions.ts';
import type { IphonePage } from './kinetic-ios-page.ts';
import { reachable } from './kinetic-ios-reachable.ts';

/** The real keyboard over the parts search: no zoom, and the field and Close stay above it. */
export async function partsSearch(page: IphonePage, name: string) {
  const before = await viewport(page);
  await page.tap('#toggle-library');
  if (!(await page.device.read(reachable, '#parts-search'))) await page.tap('#expand-library');
  await page.tap('#parts-search');
  await delay(1500);
  assert.ok(await page.device.keyboardShown(), 'The on-screen keyboard is open');
  const open = await viewport(page);
  await page.device.shot(name + '-keyboard');
  const geometry = await page.device.read(() => {
    const [root, search] = ['editor-layout', 'parts-search'].map(
      (id) => document.getElementById(id)?.getBoundingClientRect().top,
    );
    const { pageTop, offsetTop } = window.visualViewport!;
    const layout = document.querySelector<HTMLElement>('.studio-layout')?.style;
    const style = `top ${layout?.top} height ${layout?.height}`;
    return { pageTop, offsetTop, scrollY, root, search, style };
  });
  console.log('IOS keyboard', name, JSON.stringify({ before, open, geometry }));
  assert.equal(open.scale, 1, 'Safari does not zoom into the search field');
  assert.ok(open.height < before.height, 'The keyboard takes part of the screen');
  for (const id of ['parts-search', 'close-library'])
    assert.ok(await page.device.read(reachable, '#' + id), '#' + id + ' stays above the keyboard');
  await page.device.type('ball');
  await delay(500);
  assert.equal(
    await page.device.read(() => document.querySelector<HTMLInputElement>('#parts-search')?.value.toLowerCase()),
    'ball',
  );
  await page.device.shot(name + '-search');
  await page.device.read(() => {
    const search = document.querySelector<HTMLInputElement>('#parts-search')!;
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.tap('#close-library');
  await delay(1200);
  assert.deepEqual(await viewport(page), before, 'The page returns to its place, with no gap under the board');
}
