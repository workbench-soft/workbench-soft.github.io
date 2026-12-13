import type { FieldDescriptionText } from '../../../field-description-copy.ts';

export default {
  magnet: 'Magnet · {materials}',
  repel: 'Frastøtende magnet · {materials}',
  blower: 'Vifte · {deg}° kjegle',
  range: '{n} px rekkevidde',
  acceleration: '{n} m/s² maks akselerasjon',
  force: '{n} N maks kraft',
} satisfies FieldDescriptionText;
