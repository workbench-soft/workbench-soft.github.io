import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { openPage } from './paint-safari-page.mjs';
import { openSession } from './paint-safari-session.mjs';

// Chrome is here to try the check itself on a PC without Safari.
const targets = {
  mac: { driver: 'safaridriver', capabilities: { browserName: 'safari' }, control: 'Meta' },
  iphone: {
    driver: 'safaridriver',
    capabilities: {
      browserName: 'safari',
      platformName: 'iOS',
      'safari:deviceType': 'iPhone',
      'safari:useSimulator': true,
    },
    control: 'Meta',
    pointer: 'touch',
  },
  chrome: {
    driver: 'chromedriver',
    capabilities: {
      browserName: 'chrome',
      'goog:chromeOptions': {
        binary: process.env.CHROMIUM,
        args: ['--headless=new', '--no-sandbox', '--force-color-profile=srgb'],
      },
    },
  },
};

/** The page needs a view of the size that the checks expect. The window adds its own frame to it. */
async function fitWindow(session, { width, height }) {
  await session.post('/window/rect', { x: 0, y: 0, width, height });
  const script = 'return [innerWidth, innerHeight]';
  const [inner, tall] = await session.post('/execute/sync', { script, args: [] });
  await session.post('/window/rect', { width: 2 * width - inner, height: 2 * height - tall });
  return session.post('/execute/sync', { script, args: [] });
}

/** Safari on a Mac or in the iPhone simulator, in the shape of a Playwright browser. */
export async function launchSafari(name) {
  const target = targets[name];
  const port = 4797;
  const driver = spawn(target.driver, target.driver === 'chromedriver' ? [`--port=${port}`] : ['-p', String(port)], {
    stdio: 'inherit',
  });
  await delay(2000);
  const session = await openSession(`http://127.0.0.1:${port}`, target.capabilities).catch((error) => {
    driver.kill();
    throw error;
  });
  const { browserVersion, platformName, ...details } = session.capabilities;
  console.log(`${name}: ${browserVersion} on ${platformName}`, JSON.stringify(details));
  return {
    version: () => browserVersion,
    browserType: () => ({ name: () => (name === 'chrome' ? 'chromium' : 'webkit') }),
    async newPage({ viewport } = {}) {
      if (viewport && name !== 'iphone') console.log('view', await fitWindow(session, viewport));
      return openPage(session, target);
    },
    screenshot: () => session.get('/screenshot'),
    async close() {
      await session.close().catch(() => {});
      driver.kill();
    },
  };
}
