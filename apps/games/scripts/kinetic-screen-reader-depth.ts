import { withReader } from './kinetic-screen-reader-session.ts';

/** Sets the depth of a part in the 3D workshop, by ear alone. */
await withReader('depth', async (page, { news, press, fill, open }) => {
  await press('[data-menu-mode="workshop3d"]');
  await page.locator('#play').waitFor();
  await open('library');
  await fill('parts-search', 'ramp');
  await press('[data-kind="ramp"]:visible');
  await open('inspector');
  await press('#place-center');
  await news('placed', /added/i);
  await press('details:has(> summary):has(#spatial-pose):not([open]) > summary', 'collapsed');
  await fill('spatial-z', 48, 'Enter');
  await page.waitForFunction(() => document.getElementById('spatial-pose-summary')?.textContent?.includes('depth 48'));
  await news('depth', /depth 48/i);
});
