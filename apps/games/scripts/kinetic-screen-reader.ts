import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { firstCampaignFixture } from './kinetic-first-campaign-gesture.ts';
import { withReader } from './kinetic-screen-reader-session.ts';

/** The first mission from the menu to the win with a real screen reader and no pointer. */
const { series, first, kind } = firstCampaignFixture();
const { solution } = AUTHORED.find((_, index) => authoredId(index) === first.id)!;

await withReader('first mission', async (page, { hear, listen, press, fill, open }) => {
  await press('[data-menu-mode="campaigns"]');
  await press(`[data-campaign-series="${series.id}"]`);
  await press(`[data-campaign-path-next="${first.id}"]`);
  await page.locator('#play').waitFor();
  for (const part of solution) {
    await open('library');
    await press(`[data-kind="${kind}"]:visible`);
    await open('inspector');
    await press('#place-center');
    await hear('placed', 'added');
    // The exact position is in a folded section inside another one.
    for (const folded of [
      'details:has(> summary):has(.precise-panel):not([open]) > summary',
      '.precise-panel:not([open]) > summary',
    ])
      if (await page.locator(folded).count()) await press(folded, 'collapsed');
    await fill('precise-x', part.x);
    await fill('precise-y', part.y);
    await fill('precise-angle', Number(((part.a * 180) / Math.PI).toFixed(3)));
    await press('#apply-pose');
    await listen();
    await hear('moved', /sav|sent|appl/);
    await page.waitForFunction((x) => document.getElementById('pos-x')?.textContent === x, String(part.x));
  }
  await press('#play');
  await listen(8000);
  await page.locator('#victory').waitFor({ state: 'visible' });
  await hear('win', /complete|solved/);
});
