import type { RetouchCopy } from './retouch-copy-en';

export const ru: RetouchCopy = {
  group: 'Ретушь',
  strength: 'Сила',
  range: 'Диапазон',
  aligned: 'Выравнивание',
  tones: { all: 'Все тона', shadows: 'Тени', midtones: 'Полутона', highlights: 'Света' },
  tools: {
    smudge: ['Палец', 'Палец: ведите, чтобы смешать соседние цвета'],
    spotHealing: [
      'Точечное восстановление',
      'Точечное восстановление: коснитесь мелкого дефекта или проведите по нему',
    ],
    healing: ['Восстанавливающая кисть', 'Восстанавливающая кисть: Alt/Option + щелчок по образцу, затем рисуйте'],
    smoothing: ['Сглаживание', 'Сглаживание кожи: ведите, чтобы смягчить мелкую текстуру'],
    dodge: ['Осветлитель', 'Осветлитель: ведите, чтобы сделать светлее'],
    burn: ['Затемнитель', 'Затемнитель: ведите, чтобы сделать темнее'],
  },
};
export const de: RetouchCopy = {
  group: 'Retusche',
  strength: 'Stärke',
  range: 'Bereich',
  aligned: 'Ausgerichtet',
  tones: { all: 'Alle Töne', shadows: 'Tiefen', midtones: 'Mitteltöne', highlights: 'Lichter' },
  tools: {
    smudge: ['Wischfinger', 'Wischfinger: ziehen, um benachbarte Farben zu verwischen'],
    spotHealing: ['Bereichsreparatur', 'Bereichsreparatur: einen kleinen Makel antippen oder übermalen'],
    healing: ['Reparaturpinsel', 'Reparaturpinsel: Alt/Option + Klick auf eine Quelle, dann malen'],
    smoothing: ['Glätten', 'Haut glätten: ziehen, um feine Struktur weicher zu machen'],
    dodge: ['Abwedler', 'Abwedler: ziehen, um aufzuhellen'],
    burn: ['Nachbelichter', 'Nachbelichter: ziehen, um abzudunkeln'],
  },
};
export const fr: RetouchCopy = {
  group: 'Retouche',
  strength: 'Intensité',
  range: 'Gamme',
  aligned: 'Aligné',
  tones: { all: 'Tous les tons', shadows: 'Ombres', midtones: 'Tons moyens', highlights: 'Hautes lumières' },
  tools: {
    smudge: ['Doigt', 'Doigt : faites glisser pour mélanger les couleurs voisines'],
    spotHealing: ['Correcteur localisé', 'Correcteur localisé : touchez ou peignez un petit défaut'],
    healing: ['Correcteur', 'Correcteur : Alt/Option + clic sur une source, puis peignez'],
    smoothing: ['Lissage', 'Lissage de la peau : faites glisser pour adoucir la texture fine'],
    dodge: ['Densité −', 'Densité − : faites glisser pour éclaircir'],
    burn: ['Densité +', 'Densité + : faites glisser pour assombrir'],
  },
};
