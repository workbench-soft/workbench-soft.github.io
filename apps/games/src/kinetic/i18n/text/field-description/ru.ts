import type { FieldDescriptionText } from '../../../field-description-copy.ts';

export default {
  magnet: 'Магнит · {materials}',
  repel: 'Отталкивающий магнит · {materials}',
  blower: 'Воздуходув · конус {deg}°',
  range: 'дальность {n} px',
  acceleration: 'макс. ускорение {n} м/с²',
  force: 'макс. сила {n} Н',
} satisfies FieldDescriptionText;
