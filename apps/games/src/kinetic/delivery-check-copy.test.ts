import { expect, it } from 'vitest';
import { deliveryCheckText } from './delivery-check-copy.ts';

it('reports actual distinct contacts and receiver status in both supported examples', () => {
  const check = { index: 0, kind: 'ramp' as const, contacted: 1, required: 2, receiver: true };
  expect(deliveryCheckText(check, 'en')).toContain('1/2 touched · Inside receiver');
  expect(deliveryCheckText({ ...check, contacted: 2, receiver: false }, 'en')).toContain(
    '2/2 touched · Outside receiver',
  );
  expect(deliveryCheckText(check, 'ru')).toContain('контакты 1/2 · В приёмнике');
});
