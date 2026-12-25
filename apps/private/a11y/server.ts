import { createServer, type Server } from 'node:http';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll } from 'vitest';
import { fixtureResponse } from './fixture-response.ts';

let server: Server | undefined;
let browser: Browser | undefined;
let origin = '';

// One loopback server and one Chromium for each test file that imports this module.
beforeAll(async () => {
  server = createServer(fixtureResponse);
  await new Promise<void>((resolve, reject) => {
    server!.once('error', reject);
    server!.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Private fixture did not bind a port');
  origin = `http://127.0.0.1:${address.port}`;
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
});

afterAll(async () => {
  const cleanup = await Promise.allSettled([
    browser?.close(),
    server && new Promise<void>((resolve, reject) => server!.close((error) => (error ? reject(error) : resolve()))),
  ]);
  const failures = cleanup.filter((result) => result.status === 'rejected').map((result) => result.reason);
  if (failures.length) throw new AggregateError(failures, 'Private catalog fixture cleanup failed');
});

export const catalogOrigin = () => origin;

export function catalogBrowser(): Browser {
  if (!browser) throw new Error('Private fixture browser is not initialized');
  return browser;
}
