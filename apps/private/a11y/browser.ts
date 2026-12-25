import type { Page } from 'playwright';
import { inject, test as base } from 'vitest';
import type { DownloadFailure } from '../src/download.ts';
import { ownNetwork, watchPage } from './network.ts';
import { catalogBrowser, catalogOrigin } from './server.ts';

/** Each test gets a fresh page in the language and theme of its Vitest project. */
export const test = base.extend<{ width: number; page: Page }>({
  width: 390,
  page: async ({ width }, provide) => {
    const context = await catalogBrowser().newContext({
      colorScheme: inject('theme'),
      viewport: { width, height: width < 600 ? 844 : 900 },
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    const errors: string[] = [];
    try {
      await ownNetwork(context, errors);
      const page = await context.newPage();
      watchPage(page, errors);
      await provide(page);
    } finally {
      await context.close();
    }
    if (errors.length) throw new Error(`Browser errors and unexpected requests:\n${errors.join('\n')}`);
  },
});

/** Opens the catalog, or the page of a failed download, and waits for its heading. */
export async function openCatalog(page: Page, failure?: DownloadFailure) {
  await page.goto(`${catalogOrigin()}/private/?lang=${inject('lang')}${failure ? `&failure=${failure}` : ''}`);
  await page.locator('h1').waitFor();
}
