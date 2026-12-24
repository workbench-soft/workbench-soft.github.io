import { expect, it } from 'vitest';
import { resultCopy } from '../result-copy.ts';
import { countText } from './count-text.ts';

it('uses the Russian singular, few and many forms', () => {
  const text = resultCopy('ru').starParts;
  expect([1, 2, 5].map((n) => countText('ru', text, n))).toEqual([
    'Не больше 1 поставленной детали',
    'Не больше 2 поставленных деталей',
    'Не больше 5 поставленных деталей',
  ]);
});
