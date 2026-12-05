import { installationToken } from '../src/installation.ts';
import { GitHubFailure } from '../src/github-api.ts';
import { ghJson, openBrowser } from './process.mjs';
import { appSettings, appSlug } from './setup-state.mjs';

const pause = () => new Promise((resolve) => setTimeout(resolve, 5000));

async function verifyNewInstallation(values) {
  try {
    await installationToken(values);
    return true;
  } catch (error) {
    if (error instanceof GitHubFailure && error.status === 404) return false;
    throw error;
  }
}

async function waitForInstallation(url, check, open = openBrowser, sleep = pause) {
  if (await check()) {
    console.log('Organization installation already verified.');
    return;
  }
  console.log(`Install the existing App in workbench-soft. Opening ${url}`);
  await open(url).catch(() => undefined);
  const deadline = Date.now() + 15 * 60000;
  while (Date.now() < deadline) {
    if (await check()) {
      console.log('Organization installation verified.');
      return;
    }
    await sleep();
  }
  throw new Error(`Installation timed out. Credentials are saved. Finish installation at ${url}, then rerun setup.`);
}

export async function installApp(app, values) {
  const url = `https://github.com/apps/${app.slug}/installations/new`;
  await waitForInstallation(url, () => verifyNewInstallation(values));
}

export async function installedApp(app, query = ghJson) {
  let pages;
  try {
    pages = await query(['api', '--paginate', '--slurp', 'orgs/workbench-soft/installations?per_page=100']);
  } catch {
    // Some GitHub CLI credentials cannot list organization installations.
    return undefined;
  }
  if (!Array.isArray(pages) || pages.some((page) => !Array.isArray(page?.installations))) return undefined;
  const found = pages
    .flatMap((page) => page.installations)
    .find((item) => (app ? item.app_id === app.id : item.app_slug === appSlug));
  if (!found) return false;
  if (found.suspended_at) throw new Error(`The existing App installation is suspended. Review ${appSettings}.`);
  return true;
}

export async function resumeInstallation(app) {
  const status = await installedApp(app);
  if (status === true) {
    console.log('Organization installation already exists.');
    return;
  }
  if (status === undefined || !app) {
    console.log(`Could not verify an existing installation. Check ${appSettings} if deployment fails.`);
    return;
  }
  const url = `https://github.com/apps/${app.slug}/installations/new`;
  await waitForInstallation(url, async () => {
    const installed = await installedApp(app);
    if (installed === undefined)
      throw new Error(`Installation status could not be checked. Finish at ${url} and rerun setup.`);
    return installed;
  });
}
