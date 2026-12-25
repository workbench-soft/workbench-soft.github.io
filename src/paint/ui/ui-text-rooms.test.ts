import { afterEach, expect, it } from 'vitest';
import { translate } from './translate';
import { fill, loadUiText, uiText } from './ui-text';

const sources = import.meta.glob<string>(['../collaboration/**/*.ts', '../editor/shared-*.ts', '!**/*.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

afterEach(() => loadUiText('en'));

it('knows each message of a shared room', async () => {
  await loadUiText('ru');
  const files = Object.entries(sources).filter(([path]) =>
    /collaboration\/(editor-(layer|status)|room-v3-(editor|recovery|retained)|shared-room-)|editor\/shared-/.test(path),
  );
  const texts = files.flatMap(([, source]) =>
    [...source.matchAll(/'([A-Z][^'\n]+ [^'\n]*[.…?])'/g)].map(([, text]) => text),
  );
  expect(texts.length).toBeGreaterThan(60);
  expect([...new Set(texts)].filter((text) => translate(text).lang === 'en')).toEqual([]);
  expect(translate('5 local changes awaiting server confirmation.').text).toBe(fill(uiText().people.pending, 5));
});
