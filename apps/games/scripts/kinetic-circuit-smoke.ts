import type { Page } from 'playwright';

export async function circuitSmoke(a: Page, b: Page) {
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#level').selectOption('-14');
  await b.waitForFunction(() => document.getElementById('objective-title')?.textContent === 'Light the wind');
  await a.locator('[data-kind="switchedFan"]').click();
  await a.locator('#place-center').click();
  await a.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  const fan = await a.locator('#part-picker').inputValue();
  await a.locator('#part-picker').selectOption('challenge-sensor');
  await a.locator('#connect-selected').click();
  await a.locator('#part-picker').selectOption(fan);
  await a.locator('#connect-selected').click();
  await b.waitForFunction(() => document.getElementById('wire-count')?.textContent === '1 / 1');
  await b.locator('#part-picker').selectOption(fan);
  await a.locator('#play').click();
  await b.waitForFunction(() => document.getElementById('signal-state')?.textContent === 'Signal: active');
  await b.locator('#pause').click();
  await a.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
  await b.locator('#disconnect-selected').click();
  await a.waitForFunction(() => document.getElementById('wire-count')?.textContent === '0 / 1');
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#level').selectOption('-1000000000075');
  await b.waitForFunction(() => document.getElementById('objective-title')?.textContent?.startsWith('Power lab 76 /'));
  await a.locator('#campaign-kind').selectOption('power');
  await a.locator('#mission-number').fill('101');
  a.once('dialog', (dialog) => void dialog.accept());
  await a.locator('#mission-jump button[type="submit"]').click();
  await b.waitForFunction(() => document.getElementById('objective-title')?.textContent?.startsWith('Power lab 101 /'));
}
