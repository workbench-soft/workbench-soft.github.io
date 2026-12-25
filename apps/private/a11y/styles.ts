import type { Page } from 'playwright';
import { inject } from 'vitest';

/** The computed styles that show whether the production stylesheet applies. */
export const bodyStyle = (page: Page) =>
  page.evaluate(() => {
    const { backgroundColor, fontSize } = getComputedStyle(document.body);
    return { backgroundColor, fontSize };
  });

export const productionStyle = () => ({
  backgroundColor: inject('theme') === 'dark' ? 'rgb(21, 21, 21)' : 'rgb(250, 250, 250)',
  fontSize: '16px',
});
