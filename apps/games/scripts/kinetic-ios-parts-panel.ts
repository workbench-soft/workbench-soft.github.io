// oxlint-disable unicorn/consistent-function-scoping -- these functions are sent to the page as text.
import { settle, type IphonePage } from './kinetic-ios-page.ts';
import { reachable } from './kinetic-ios-reachable.ts';

/** The panel is already open when a phone lies on its side, and a second tap would close it. */
export async function openParts(page: IphonePage) {
  const open = () => document.getElementById('toggle-library')?.getAttribute('aria-expanded') === 'true';
  if (!(await page.device.read(open))) await page.tap('#toggle-library');
}

export async function choosePart(page: IphonePage, kind: string) {
  await openParts(page);
  const mission = `.mission-part-choice[data-kind="${kind}"]`;
  const listed = `#parts-library .part[data-kind="${kind}"]`;
  const shown = (name: string) => !!document.querySelector(name)?.checkVisibility();
  // The upright panel stays in search mode after a search. The same button brings the mission parts back.
  if (!(await page.device.read(shown, mission)) && (await page.device.read(shown, '#expand-library')))
    await page.tap('#expand-library');
  await page.tap((await page.device.read(shown, mission)) ? mission : listed);
}

/** Search is behind a plus button when the phone is upright and in a folded section when it lies on its side. */
export async function openSearch(page: IphonePage) {
  await openParts(page);
  if (await page.device.read(reachable, '#parts-search')) return;
  const upright = await page.device.read(() => !!document.querySelector('#expand-library')?.checkVisibility());
  await page.tap(upright ? '#expand-library' : '#library-options > summary');
}

/** The editor refuses a change while it saves the last one, so ask until the speed stays. */
export async function slowRun(page: IphonePage) {
  for (let turn = 0; turn < 5; turn++) {
    await page.device.read(() => {
      const speed = document.querySelector<HTMLSelectElement>('#run-speed')!;
      speed.value = '0.25';
      speed.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await settle();
    if (await page.device.read(() => document.querySelector<HTMLSelectElement>('#run-speed')?.value === '0.25')) return;
  }
  throw new Error('The slow run speed does not stay');
}
