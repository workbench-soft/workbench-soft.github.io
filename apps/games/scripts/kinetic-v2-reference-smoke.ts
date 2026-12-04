import { selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Authored } from '../src/shared/machine-puzzle-builder.ts';
import { placeV2Part } from './kinetic-v2-place-smoke.ts';
import { v2Credits, v2Saved } from './kinetic-v2-smoke-sync.ts';
import { v2Step } from './kinetic-v2-smoke-evidence.ts';

// The recipe stays in the Node test runner. Every edit uses the real player UI.
export async function v2ReferenceSmoke(a: Page, b: Page, puzzle: Authored, level: number) {
  const ids = new Map<string, string>();
  for (const [index, part] of puzzle.solution.entries()) {
    const [page, peer] = index % 2 ? [b, a] : [a, b];
    ids.set(part.id, await placeV2Part(page, peer, part));
  }
  let connected = 0;
  for (const [from, to, port] of puzzle.solutionWires ?? []) {
    v2Step('Connect link ' + (connected + 1) + ': ' + from + ' → ' + to + (port ? ' / ' + port : ''));
    await v2Saved(a);
    await selectPart(a, ids.get(from) ?? from);
    await a.locator('#connect-selected').click();
    await selectPart(a, ids.get(to) ?? to);
    if (port) await a.getByRole('button', { name: 'Connect to ' + port.toUpperCase(), exact: true }).click();
    else await a.locator('#connect-selected').click();
    await b.waitForFunction(
      (count) =>
        ['wire-count', 'transmission-count', 'rope-count', 'weld-count'].reduce(
          (total, id) => total + parseInt(document.getElementById(id)?.textContent ?? '0', 10),
          0,
        ) === count,
      ++connected,
    );
    await v2Saved(a);
  }
  v2Step('Run seed 1 and verify victory plus personal credit on both clients');
  await a.locator('#play').click();
  await Promise.all([
    a.locator('#victory').waitFor({ state: 'visible' }),
    b.locator('#victory').waitFor({ state: 'visible' }),
  ]);
  for (const page of [a, b]) {
    assert.equal(
      await page.locator('#goal-progress').textContent(),
      puzzle.level.goals.length + ' / ' + puzzle.level.goals.length + ' objectives complete',
    );
    await page.waitForFunction(
      (id) => JSON.parse(localStorage.getItem('kinetic-completed') ?? '[]').includes(id),
      level,
    );
  }
  v2Step('Reload mobile after victory');
  await v2Credits([b], () => b.reload());
  await b.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await b.locator('#victory').waitFor({ state: 'visible' });
  v2Step('Reset won mission and finish both credit refreshes');
  await v2Credits([a, b], () => a.locator('#reset').click());
  await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  v2Step('Reload desktop after reset');
  await v2Credits([a], () => a.reload());
  await a.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  for (const page of [a, b]) {
    assert.equal(await page.locator('#level').inputValue(), String(level));
    assert.equal(await page.locator('#count').textContent(), puzzle.solution.length + ' / ' + puzzle.level.budget);
    assert.equal(await page.locator('#victory').isVisible(), false);
  }
}
