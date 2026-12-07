import { libraryEntryCopy } from './library-entry-copy.ts';

const labels = {
  en: ['Ball', 'Ramp', 'Add a ball', 'Add a ramp below the ball'],
  ru: ['Шар', 'Рампа', 'Добавить шар', 'Добавить рампу под шаром'],
  de: ['Kugel', 'Rampe', 'Kugel hinzufügen', 'Rampe unter der Kugel hinzufügen'],
  fr: ['Bille', 'Rampe', 'Ajouter une bille', 'Ajouter une rampe sous la bille'],
  es: ['Bola', 'Rampa', 'Añadir una bola', 'Añadir una rampa debajo de la bola'],
  zh: ['球', '斜坡', '添加球', '在球下方添加斜坡'],
  ja: ['ボール', '坂', 'ボールを追加', 'ボールの下に坂を追加'],
  ko: ['공', '경사로', '공 추가', '공 아래에 경사로 추가'],
  nb: ['Kule', 'Rampe', 'Legg til en kule', 'Legg til en rampe under kulen'],
} as const;

export function starterBuildCopy(locale?: string) {
  const { lang } = libraryEntryCopy(locale);
  const [ball, ramp, addBall, addRamp] = labels[lang];
  return { lang, ball, ramp, addBall, addRamp };
}
