import { execFileSync } from 'node:child_process';
import { verifyProductionRelease } from './kinetic-production-release.ts';
import { verifyN05Browser } from './kinetic-n05-browser.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

const origin = 'https://games.workbench-soft.com';
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
await verifyProductionRelease(sourceSha);
const result = await verifyN05Browser(origin);
await verifyProductionRelease(sourceSha);
console.info('KINETIC_N05_BROWSER_ACCEPTANCE', JSON.stringify({ ...result, sourceSha }));
