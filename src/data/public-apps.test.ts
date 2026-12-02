import { expect, it } from 'vitest';
import { appPath, appSchema, publicApps } from './public-apps';

it('publishes only public apps at unique crawlable paths in alphabetical order', () => {
  const apps = publicApps();
  const paths = apps.map(appPath);
  const names = apps.map((app) => app.name);
  expect(apps.length).toBeGreaterThan(0);
  expect(apps.every((app) => app.kind === 'app')).toBe(true);
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths.every((path) => /^\/apps\/[a-z0-9-]+\/$/.test(path))).toBe(true);
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
  for (const app of apps) {
    const schema = appSchema(app, 'https://workbench-soft.com/');
    expect(schema.url).toBe(`https://workbench-soft.com${appPath(app)}`);
    expect(schema.publisher['@id']).toBe('https://workbench-soft.com/#org');
    expect(schema.description).toBe(app.lede);
  }
});
