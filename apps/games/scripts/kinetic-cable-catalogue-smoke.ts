import assert from 'node:assert/strict';
import { join } from 'node:path';
import type { Page } from 'playwright';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { openCableMission } from './kinetic-cable-room-fixture.ts';
import { CATAPULT_MISSIONS } from '../src/shared/machine-catapult-missions.ts';
import { CHAIN_MISSIONS } from '../src/shared/machine-chain-missions.ts';
import { COMBINED_DEVICE_MISSIONS } from '../src/shared/machine-combined-device-missions.ts';
import { SLACK_HOIST_MISSIONS } from '../src/shared/machine-slack-hoist-missions.ts';
import { auditAccessibility } from './kinetic-a11y-axe.ts';
import { connectCableParts, placeCablePart } from './kinetic-cable-browser-controls.ts';
import { closePanels, paint } from './kinetic-panel-smoke-support.ts';
import { connected, waitForPhase } from './kinetic-smoke-helpers.ts';

const lessons = [...SLACK_HOIST_MISSIONS, ...CATAPULT_MISSIONS, ...CHAIN_MISSIONS, ...COMBINED_DEVICE_MISSIONS];
const victory = (page: Page) => page.locator('#victory').waitFor({ state: 'visible' });

async function counts(page: Page, ropeTotal: number, wireTotal: number) {
  await page.waitForFunction(
    ({ ropes, wires }) =>
      [
        ['rope-count', ropes],
        ['wire-count', wires],
      ].every(
        ([id, count]) => !count || Number.parseInt(document.getElementById(String(id))?.textContent ?? '') === count,
      ),
    { ropes: ropeTotal, wires: wireTotal },
  );
}

async function viewEvidence(page: Page, kind: string) {
  await closePanels(page);
  const folder = process.env.KINETIC_SCREENSHOT_DIR;
  await paint(page);
  if (folder) await page.screenshot({ path: join(folder, 'w03-' + kind + '-2d.png') });
  const orbit = page.locator('#orbit');
  await orbit.press('Enter');
  await page.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
  await paint(page);
  if (folder) await page.screenshot({ path: join(folder, 'w03-' + kind + '-3d.png') });
  await orbit.press('Enter');
  await page.locator('canvas.kinetic-3d').waitFor({ state: 'hidden' });
}

export async function cableCatalogueSmoke(desktop: Page, mobile: Page) {
  for (const [index, puzzle] of lessons.entries()) {
    const slot = AUTHORED.indexOf(puzzle);
    assert.ok(slot >= 0, 'Registered public mechanical lesson');
    await openCableMission(desktop, mobile, authoredId(slot), puzzle.level.title);
    await Promise.all(
      [desktop, mobile].map((page) =>
        page.waitForFunction(
          (title) => document.getElementById('objective-title')?.textContent === title,
          puzzle.level.title,
        ),
      ),
    );
    await Promise.all([waitForPhase(desktop, 'EDIT'), waitForPhase(mobile, 'EDIT')]);
    const placed = new Map<string, string>();
    for (const part of puzzle.solution) placed.set(part.id, await placeCablePart(desktop, part));
    let ropes = 0;
    let wires = 0;
    for (const [from, to] of puzzle.solutionWires ?? []) {
      await connectCableParts(desktop, placed.get(from) ?? from, placed.get(to) ?? to);
      if (puzzle.level.ropes) ropes++;
      else wires++;
      await counts(mobile, ropes, wires);
    }
    const kind = puzzle.solution[0].kind;
    await viewEvidence(desktop, kind);
    await closePanels(mobile);
    if (index === 0) await auditAccessibility(mobile, 'w03-cable-mobile-edit');
    await desktop.locator('#save-status[data-status="saved"]').waitFor();
    await mobile.locator('#play').tap();
    await Promise.all([victory(desktop), victory(mobile)]);
    await mobile.reload();
    await connected(mobile);
    await victory(mobile);
    await counts(mobile, ropes, wires);
    await desktop.locator('#reset').press('Enter');
    await Promise.all([waitForPhase(desktop, 'EDIT'), waitForPhase(mobile, 'EDIT')]);
    await counts(mobile, ropes, wires);
    assert.equal(
      await mobile.locator('#goal-progress').textContent(),
      '0 / ' + puzzle.level.goals.length + ' objectives complete',
    );
    console.log('W03_MECHANICAL_MISSION ' + JSON.stringify({ kind, id: authoredId(slot), ropes, wires }));
  }
}
