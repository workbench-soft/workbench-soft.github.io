import { expect, test } from 'vitest';
import { checkLive } from '../../../scripts/design-catalog-live-check.mjs';
import { catalog } from './catalog';
import { previewIds, previewIndex } from './preview/discovery';

const page = `<article data-design-source="${catalog.sourceRevision}">${catalog.sourceRevision}</article>`;
const live = async (url: string) => (url.endsWith('.json') ? JSON.stringify(previewIndex) : page);

test('a deployed catalog with this snapshot passes', async () => {
  expect(await checkLive(catalog, 'https://example.test/', live)).toEqual([]);
});

test('an older page, an older package and a missing page fail', async () => {
  const old = page.replaceAll(catalog.sourceRevision, '0'.repeat(40));
  const errors = await checkLive(catalog, 'https://example.test/', async (url: string) => {
    if (url.endsWith('previews.md')) throw new Error('HTTP 404');
    if (url.endsWith('.json')) return JSON.stringify({ ...previewIndex, package: { version: '0.0.1' } });
    return url.includes('/de/') ? old : page;
  });
  expect(errors).toEqual([
    'docs/design-system/catalog/previews.json shows another snapshot',
    'docs/design-system/catalog/previews.md: HTTP 404',
    'de/docs/design-system/catalog/ shows another snapshot',
    expect.stringMatching(/^de\/docs\/design-system\/catalog\/components\/.+ shows another snapshot$/),
  ]);
});

test('each component of the preview package has a preview', () => {
  const published = catalog.components.filter(({ react }) => react.length).map(({ id }) => id);
  expect([...previewIds].sort()).toEqual(published.sort());
});
