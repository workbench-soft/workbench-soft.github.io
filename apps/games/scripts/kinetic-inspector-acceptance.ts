import { chromium } from 'playwright';
import { inspectorExperienceSmoke } from './kinetic-inspector-experience-smoke.ts';

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  await inspectorExperienceSmoke(browser, 'http://127.0.0.1:8787');
} finally {
  await browser.close();
}
