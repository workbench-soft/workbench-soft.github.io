import type { FieldDescriptionText } from '../../../field-description-copy.ts';

export default {
  magnet: 'Magnet · {materials}',
  repel: 'Abstoßender Magnet · {materials}',
  blower: 'Gebläse · {deg}°-Kegel',
  range: '{n} px Reichweite',
  acceleration: '{n} m/s² max. Beschleunigung',
  force: '{n} N max. Kraft',
} satisfies FieldDescriptionText;
