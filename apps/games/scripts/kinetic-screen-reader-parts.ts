import { withReader } from './kinetic-screen-reader-session.ts';

/** Wires a switch to a NOT gate in the 2D workshop, then sets the depth of a part in the 3D workshop, by ear alone. */
await withReader('wire', async (page, { hear, listen, press, fill, open, choose }) => {
  await press('[data-menu-mode="workshop"]');
  await page.locator('#play').waitFor();
  for (const [kind, name] of [
    ['notGate', 'NOT'],
    ['manualSwitch', 'switch'],
  ]) {
    await open('library');
    await fill('parts-search', name);
    await press(`[data-kind="${kind}"]:visible`);
    await open('inspector');
    await press('#place-center');
    await listen();
    await hear('placed', 'added');
  }
  if (!(await page.locator('#connect-selected').isVisible()))
    await press('#inspector-connections > summary', 'collapsed');
  await press('#connect-selected');
  await choose('connection-target', /not/i);
  await press('#connect-selected');
  await listen();
  await hear('connected', 'connect|wire');
  await page.waitForFunction(() => document.getElementById('wire-count')?.textContent?.startsWith('1'));
  await press('#play');
  await listen();
  await hear('run', 'running');
});

await withReader('depth', async (page, { hear, listen, press, fill, open }) => {
  await press('[data-menu-mode="workshop3d"]');
  await page.locator('#play').waitFor();
  await open('library');
  await fill('parts-search', 'ramp');
  await press('[data-kind="ramp"]:visible');
  await open('inspector');
  await press('#place-center');
  await listen();
  await hear('placed', 'added');
  await press('details:has(> summary):has(#spatial-pose):not([open]) > summary', 'collapsed');
  await fill('spatial-z', 48, 'Enter');
  await page.waitForFunction(() => document.getElementById('spatial-pose-summary')?.textContent?.includes('depth 48'));
  await listen();
  await hear('depth', 'depth 48');
});
