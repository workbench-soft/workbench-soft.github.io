import { afterAll, afterEach, beforeAll, inject } from 'vitest';
import { chromium, type Browser, type Page } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { gameBoundary } from './guard.ts';
import type { PartyRoom } from './party-room.ts';
import type { Lang } from '../src/shared/protocol.ts';

export function gamePages() {
  const matrix = inject('matrix'),
    origin = inject('workerOrigin');
  let browser: Browser;
  const active: { page: Page; boundary: Awaited<ReturnType<typeof gameBoundary>> }[] = [];
  beforeAll(async () => {
    browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  });
  afterEach(async ({ task }) => {
    const failures: unknown[] = [];
    try {
      if (task.result?.state === 'fail' || active.some(({ boundary }) => boundary.errors.length)) {
        await mkdir('artifacts/accessibility', { recursive: true });
        for (const [index, { page }] of active.entries()) {
          const name = `${task.suite?.name}-${matrix.colorScheme}-${matrix.width}-${index}`.replace(
            /[^a-z0-9-]/gi,
            '-',
          );
          if (!page.isClosed()) await page.screenshot({ path: `artifacts/accessibility/${name}.png` });
        }
      }
    } catch (error) {
      failures.push(error);
    }
    const settled = await Promise.allSettled(active.splice(0).map(({ boundary }) => boundary.close()));
    for (const result of settled) if (result.status === 'rejected') failures.push(result.reason);
    if (failures.length) throw new AggregateError(failures, 'Owned browser fixture failed');
  });
  afterAll(async () => {
    await browser?.close();
  });
  const open = async (path: string, party?: PartyRoom, locale: Lang = 'en') => {
    const context = await browser.newContext({
      colorScheme: matrix.colorScheme,
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
      viewport: { width: matrix.width, height: 900 },
      locale,
    });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(15_000);
      const boundary = await gameBoundary(context, page, origin, party);
      active.push({ page, boundary });
      await page.goto(origin + path);
      await page.locator('main').waitFor();
      await page.waitForFunction(() => document.readyState === 'complete');
      return page;
    } catch (error) {
      await context.close();
      throw error;
    }
  };
  return {
    open,
    async close(page: Page) {
      const index = active.findIndex((item) => item.page === page);
      if (index !== -1) await active.splice(index, 1)[0].boundary.close();
    },
  };
}
