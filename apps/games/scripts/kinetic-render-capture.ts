import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Page } from 'playwright';
import type { captureReferenceSheets } from './kinetic-render-reference-page.ts';
import type { checkSceneLifecycle } from './kinetic-render-lifecycle.ts';

export async function captureEvidence(page: Page, references: string) {
  const lifecycle = await page.evaluate(() => {
    const check = (window as Window & { kineticLifecycle?: typeof checkSceneLifecycle }).kineticLifecycle;
    if (!check) throw Error('Kinetic lifecycle check unavailable');
    return check();
  });
  console.log('KINETIC_SCENE_LIFECYCLE ' + JSON.stringify(lifecycle));
  mkdirSync(references, { recursive: true });
  const sheets = await page.evaluate(() => {
    const capture = (window as Window & { kineticReferences?: typeof captureReferenceSheets }).kineticReferences;
    if (!capture) throw new Error('Kinetic reference capture is unavailable');
    return capture();
  });
  for (const sheet of sheets)
    writeFileSync(resolve(references, sheet.name + '.png'), Buffer.from(sheet.png.split(',')[1]!, 'base64'));
  const referencePixels = sheets.map(({ name, counts }) => ({ name, counts }));
  writeFileSync(resolve(references, 'reference-pixels.json'), JSON.stringify(referencePixels, null, 2) + '\n');
  writeFileSync(resolve(references, 'lifecycle.json'), JSON.stringify(lifecycle, null, 2) + '\n');
}
