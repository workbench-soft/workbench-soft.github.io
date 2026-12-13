import type { FieldDescriptionText } from '../../../field-description-copy.ts';

export default {
  magnet: '磁石 · {materials}',
  repel: '反発する磁石 · {materials}',
  blower: '送風機 · {deg}° の円錐',
  range: '範囲 {n} px',
  acceleration: '最大加速度 {n} m/s²',
  force: '最大力 {n} N',
} satisfies FieldDescriptionText;
