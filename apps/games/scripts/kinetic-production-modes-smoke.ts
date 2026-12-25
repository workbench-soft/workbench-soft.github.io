import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { customMissionSmoke } from './kinetic-custom-mission-smoke.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';
import { modeMatch, modeMatches } from './kinetic-modes-smoke.ts';
import { verifyProductionRelease } from './kinetic-production-release.ts';

requireLiveRunner();

// One complete match with three browsers in each game mode, then a player's own mission, on the live release.
const origin = 'https://games.workbench-soft.com';
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
await verifyProductionRelease(sourceSha);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const matches: Record<string, number> = {};
try {
  for (const mode of Object.keys(modeMatches)) matches[mode] = await modeMatch(browser, origin, mode);
  await customMissionSmoke(browser, origin);
} finally {
  await browser.close();
}
await verifyProductionRelease(sourceSha);
console.info('KINETIC_MODES_PRODUCTION', JSON.stringify({ players: 3, matches, ownMission: true, sourceSha }));
