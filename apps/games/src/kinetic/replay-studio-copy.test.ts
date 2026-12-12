import { expect, it } from 'vitest';
import { replayStudioCopy } from './replay-studio-copy.ts';

it('translates preparation feedback and Russian plurals while preserving unknown errors', () => {
  const ru = replayStudioCopy('ru-RU');
  expect(ru.parts(1)).toBe('1 деталь');
  expect(ru.parts(22)).toBe('22 детали');
  expect(ru.parts(15)).toBe('15 деталей');
  expect(ru.message('Reading replay…')).toEqual({ text: 'Чтение повтора…', lang: 'ru' });
  expect(ru.message('Future error')).toEqual({ text: 'Future error', lang: 'en' });
  expect(replayStudioCopy('pt-BR').title).toBe('Review the run');
  expect(replayStudioCopy('en').result(2, 'victory')).toBe('2 parts · Recorded goal reproduced');
});
