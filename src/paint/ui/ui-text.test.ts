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
    for (const area of Object.keys(english) as (keyof typeof english)[]) {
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

it('knows each message the dialogs get from the engine', async () => {
  await loadUiText('ko');
  const files = Object.entries(sources).filter(
    ([path]) =>
      /\/(editor-forms|image-import|inpaint-|model-|neural-upscale|recent-|recovery-recent|seedvr2-|shared-v3-raster-gestures|shortcut-reference|upscale-)/.test(
        path,
      ) && !path.includes('preview-labels'),
  );
  const texts = files.flatMap(([, source]) =>
    [...source.matchAll(/'([A-Z][^'\n]+ [^'\n]*[.…?)])'/g)].map(([, text]) => text),
  );
  expect(texts.length).toBeGreaterThan(80);
  expect([...new Set(texts)].filter((text) => translate(text).lang === 'en')).toEqual([]);
});

it('translates the reason inside a message and leaves a name alone', async () => {
  await loadUiText('de');
  const { action, file } = uiText();
  const reason = 'Canvas 2D context is unavailable.';
  expect(translate('Could not transform layer: ' + reason).text).toBe(fill(action.transformFailed, action.noCanvas));
  expect(translate('Saved locally: Color. Original and undo/redo retained.').text).toBe(
    fill(file.savedLocally, 'Color'),
  );
  await loadUiText('ru');
  const { job } = uiText();
  expect(translate('Photo (x4plus) · 67 MB saved').text).toBe(job.photo + ' · ' + fill(job.saved, '67 MB'));
  expect(translate('Photo (x4plus) · 12.5 MB / 67 MB').text).toBe(job.photo + ' · 12.5 MB / 67 MB');
  expect(translate('Preparing Photo (x4plus) inference · 512 px tiles…').lang).toBe('ru');
  expect(translate('Choose up to 50 megapixels and 16384 pixels per side.').text).toContain('16384');
  await loadUiText('de');
  expect(translate('Select a comet')).toEqual({ text: 'Select a comet', lang: 'en' });
  expect(uiLanguage()).toBe('de');
  await loadUiText('en');
  const fault = 'Unexpected neural model output dimensions.';
  expect(translate(fault).text).toBe(fault);
});
