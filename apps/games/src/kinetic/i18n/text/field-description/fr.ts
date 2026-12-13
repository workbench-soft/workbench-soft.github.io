import type { FieldDescriptionText } from '../../../field-description-copy.ts';

export default {
  magnet: 'Aimant · {materials}',
  repel: 'Aimant répulsif · {materials}',
  blower: 'Souffleur · cône de {deg}°',
  range: 'portée {n} px',
  acceleration: 'accélération max. {n} m/s²',
  force: 'force max. {n} N',
} satisfies FieldDescriptionText;
