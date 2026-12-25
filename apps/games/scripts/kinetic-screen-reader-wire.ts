import { withReader } from './kinetic-screen-reader-session.ts';

/** Wires a switch to a NOT gate in the 2D workshop, by ear alone. */
await withReader('wire', async (page, { news, press, fill, open, choose }) => {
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
    await news('placed', /added|pieces? left|part selected/i);
  }
  if (!(await page.locator('#connect-selected').isVisible()))
    await press('#inspector-connections > summary', 'collapsed');
  await press('#connect-selected');
  await choose('connection-target', /not/i);
  await press('#connect-selected');
  await news('connected', /connect|wire/i);
  await page.waitForFunction(() => document.getElementById('wire-count')?.textContent?.startsWith('1'));
  await press('#play');
  await news('run', /running/i);
});
