import { expect, it } from 'vitest';
import { movedPlace } from './LayerOrderResult';
import type { LayerListState, LayerRowState } from './layer-types';
import { paintLanguages } from './paint-language';
import { resultLocales } from './result-copy';
import { translate } from './translate';
import { loadUiText } from './ui-text';

const marks = (text: string) => (text.match(/\{\d\}/g) ?? []).sort();
const layers = (activeId: number, ...ids: number[]): LayerListState => ({
  activeId,
  rows: ids.map((id) => ({ id }) as LayerRowState),
});

it('translates each result with the same numbers', () => {
  expect(Object.keys(resultLocales)).toEqual([...paintLanguages]);
  const { en, ...translated } = resultLocales;
  for (const copy of Object.values(translated)) {
    expect(Object.keys(copy)).toEqual(Object.keys(en));
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(copy[key]).not.toBe(en[key]);
      expect(marks(copy[key])).toEqual(marks(en[key]));
    }
  }
});

it('reads the numbers out of a report of the engine', async () => {
  await loadUiText('ru');
  expect(translate('Undone. Steps left: 3')).toEqual({ text: 'Отменено. Осталось шагов: 3', lang: 'ru' });
  await loadUiText('de');
  expect(translate('Selection: 12 × 40 px').text).toBe('Auswahl: 12 × 40 px');
  await loadUiText('en');
  expect(translate('Selection cleared.')).toEqual({ text: 'Selection cleared.', lang: 'en' });
});

it('marks a message it has no translation for as English', () => {
  expect(translate('A text no catalog has.')).toEqual({ text: 'A text no catalog has.', lang: 'en' });
});

it('reports a layer only when the same layers change their order', () => {
  expect(movedPlace(layers(1, 1, 2, 3), layers(1, 2, 1, 3))).toBe(2);
  expect(movedPlace(layers(1, 1, 2, 3), layers(2, 1, 2, 3))).toBe(0);
  expect(movedPlace(layers(1, 1, 2), layers(1, 3, 1, 2))).toBe(0);
  expect(movedPlace(layers(3, 1, 2, 3), layers(3, 2, 1, 3))).toBe(0);
});
