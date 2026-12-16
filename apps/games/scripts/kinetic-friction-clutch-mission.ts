import assert from 'node:assert/strict';
import { join } from 'node:path';
import type { Page } from 'playwright';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { FRICTION_CLUTCH_MISSIONS } from '../src/shared/machine-authored-friction-clutch.ts';
import { openCableMission } from './kinetic-cable-room-fixture.ts';
import { clutchConnection } from './kinetic-friction-clutch-setup.ts';
import { connected, place } from './kinetic-smoke-helpers.ts';

export async function clutchMissionSmoke(a: Page, b: Page) {
  for (const [index, puzzle] of FRICTION_CLUTCH_MISSIONS.entries()) {
    const position = AUTHORED.indexOf(puzzle);
    assert.ok(position >= 0, 'The teaching mission is registered in the published catalogue');
    const id = authoredId(position);
    await openCableMission(a, b, id, puzzle.level.title);
    await b.waitForFunction(
      (title) => document.getElementById('objective-title')?.textContent === title,
      puzzle.level.title,
    );
    const heavy = index === 1;
    const clutch = await place(
      a,
      heavy ? 'heavyFrictionClutch' : 'lightFrictionClutch',
      heavy ? 'Heavy friction clutch' : 'Light friction clutch',
      480,
      300,
    );
    await clutchConnection(a, 'challenge-drive', clutch, 1);
    await clutchConnection(a, clutch, 'challenge-receiver', 2);
    if (heavy) await clutchConnection(a, 'challenge-switch', 'challenge-timer', 3);
    await clutchConnection(a, heavy ? 'challenge-timer' : 'challenge-switch', clutch, heavy ? 4 : 3);
    await a.locator('#save-status[data-status="saved"]').waitFor();
    await b.locator('#play').tap();
    for (const page of [a, b]) {
      await page.locator('#victory').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#goal-progress').textContent(), '1 / 1 objectives complete');
    }
    if (process.env.KINETIC_SCREENSHOT_DIR)
      await a.screenshot({ path: join(process.env.KINETIC_SCREENSHOT_DIR, 'w03-clutch-mission-' + index + '.png') });
    await b.reload();
    await connected(b);
    await b.locator('#victory').waitFor({ state: 'visible' });
    assert.equal(await b.locator('#transmission-count').textContent(), '2 / 2');
    await a.locator('#reset').click();
    await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
    assert.equal(await b.locator('#goal-progress').textContent(), '0 / 1 objectives complete');
  }
}
