import { installationToken } from '../src/installation.ts';
import { GitHubFailure } from '../src/github-api.ts';
import { openBrowser } from './process.mjs';
export async function installApp(app, values) {
  const url = `https://github.com/apps/${app.slug}/installations/new`;
  console.log(`Install the App in workbench-soft. Opening ${url}`);
  await openBrowser(url).catch(() => undefined);
  const deadline = Date.now() + 15 * 60000;
  while (Date.now() < deadline) {
    try {
      await installationToken(values);
      console.log('Organization installation verified.');
      return;
    } catch (error) {
      if (!(error instanceof GitHubFailure) || error.status !== 404) {
        throw new Error(
          `Could not verify installation. Credentials are saved. Install ${url}, then run setup.mjs --resume.`,
        );
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  throw new Error(
    `Installation timed out. Credentials are saved. Install ${url} in workbench-soft, then run setup.mjs --resume.`,
  );
}
