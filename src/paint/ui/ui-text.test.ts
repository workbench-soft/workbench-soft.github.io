import { afterEach, expect, it } from 'vitest';
import { advancedFields } from '../engine/advanced-field-schema';
import { layerBlends } from '../engine/layer-commands';
import { modifierHints } from '../engine/modifier-hints';
import { initialPropertyButtons } from '../engine/property-button-schema';
import { sourceMessage, toolGuide, toolNames, toolStatus } from '../engine/tool-presentation';
import { blendText } from './blend-text';
import { paintLanguages } from './paint-language';
import { toolTitle } from './tool-title';
import { translate } from './translate';
import { fill, loadUiText, uiLanguage, uiText } from './ui-text';

const sources = import.meta.glob<string>(['../editor/**/*.ts', '../engine/**/*.ts', '!**/*.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const marks = (text: string) => (text.match(/\{\d\}/g) ?? []).sort();
const others = paintLanguages.filter((language) => language !== 'en');

afterEach(() => loadUiText('en'));

it('keeps the names and numbers of each text in each language', async () => {
  const english = uiText();
  for (const language of others) {
    await loadUiText(language);
    for (const area of ['action', 'file', 'guide', 'layer', 'panel'] as const) {
      const text: Record<string, string> = uiText()[area];
      expect(Object.keys(text)).toEqual(Object.keys(english[area]));
      for (const [key, value] of Object.entries(english[area])) expect(marks(text[key]), key).toEqual(marks(value));
    }
  }
});

it('knows each label, guide and hint the engine gives the panel', async () => {
  await loadUiText('ru');
  const tools = Object.keys(toolNames);
  const texts = [
    ...tools.flatMap((tool) =>
      [true, false].flatMap((is) => [toolGuide(tool, is, !is), toolStatus(tool, is, !is), toolStatus(tool, false, is)]),
    ),
    ...tools.flatMap((tool) => modifierHints(tool, 'Alt', 'Ctrl', true).map(([, , label]) => label)),
    ...advancedFields.flatMap(({ id, options, placeholder }) => [
      ...(id === 'retouchTone' ? [] : options.map((option) => option.label)),
      ...(placeholder ? [placeholder] : []),
    ]),
    ...Object.values(initialPropertyButtons()).flatMap(({ label, title }) => (title ? [label, title] : [label])),
    ...[true, false].flatMap((is) => [sourceMessage(is, true), sourceMessage(false, is)]),
  ];
  expect([...new Set(texts)].filter((text) => translate(text).lang === 'en')).toEqual([]);
  expect(layerBlends.map(({ value }) => blendText(value)).every(Boolean)).toBe(true);
  expect(tools.filter((tool) => toolTitle(tool, toolNames[tool]) === toolNames[tool])).toEqual([]);
});

it('knows each message the engine says', async () => {
  await loadUiText('ja');
  const calls = Object.values(sources).flatMap((source) => source.match(/\b(?:say|recoveryStatus)\([^;]*;/g) ?? []);
  const said = calls.flatMap((call) => [...call.matchAll(/'([A-Z][^']+[.…])'/g)].map(([, text]) => text));
  expect(said.length).toBeGreaterThan(50);
  expect([...new Set(said)].filter((text) => translate(text).lang === 'en')).toEqual([]);
});

it('translates the reason inside a message and leaves a name alone', async () => {
  await loadUiText('de');
  const { action, file } = uiText();
  const reason = 'Canvas 2D context is unavailable.';
  expect(translate('Could not transform layer: ' + reason).text).toBe(fill(action.transformFailed, action.noCanvas));
  expect(translate('Saved locally: Color. Original and undo/redo retained.').text).toBe(
    fill(file.savedLocally, 'Color'),
  );
  expect(translate('Select a comet')).toEqual({ text: 'Select a comet', lang: 'en' });
  expect(uiLanguage()).toBe('de');
});
