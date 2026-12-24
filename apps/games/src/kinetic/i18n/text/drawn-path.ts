import type { DrawnPathText } from '../../drawn-path-copy.ts';

export const drawnPathEurope: Record<'ru' | 'de' | 'fr' | 'es', DrawnPathText> = {
  ru: {
    drawnChute: 'Рисованный жёлоб',
    detail: { drawnChute: 'Проведи жёлоб через точки в 3D-мастерской. Бортики держат шар на дорожке.' },
    start: 'Поставьте первую точку жёлоба. Page Up, Page Down или Shift + колесо меняют её высоту.',
    next: 'Точек: {n}. Добавьте ещё или нажмите Enter, чтобы закончить. Backspace или касание последней точки удаляет её.',
    second: 'Сначала добавьте вторую точку.',
    bend: 'Слишком крутой поворот. Отодвиньте точку дальше или поверните меньше.',
    full: 'В жёлобе не больше {n} точек. Закончите этот и начните новый.',
    finish: 'Закончить жёлоб',
  },
  de: {
    drawnChute: 'Gezeichnete Rinne',
    detail: {
      drawnChute: 'Lege in der 3D-Werkstatt eine Rinne durch deine Punkte. Die Ränder halten eine Kugel in der Bahn.',
    },
    start: 'Setze den ersten Punkt der Rinne. Bild auf, Bild ab oder Umschalt + Mausrad ändert die Höhe.',
    next: 'Punkte: {n}. Setze weitere oder beende mit Enter. Rücktaste oder Tippen auf den letzten Punkt entfernt ihn.',
    second: 'Setze zuerst einen zweiten Punkt.',
    bend: 'Diese Kurve ist zu eng. Setze den Punkt weiter weg oder biege weniger ab.',
    full: 'Eine Rinne hat höchstens {n} Punkte. Beende sie und beginne eine neue.',
    finish: 'Rinne fertigstellen',
  },
  fr: {
    drawnChute: 'Goulotte tracée',
    detail: {
      drawnChute: 'Trace une goulotte par des points dans l’atelier 3D. Ses rebords gardent la bille sur la piste.',
    },
    start: 'Placez le premier point de la goulotte. Page préc., Page suiv. ou Maj + molette change sa hauteur.',
    next: 'Points : {n}. Ajoutez-en un autre ou appuyez sur Entrée pour finir. Retour arrière ou un appui sur le dernier point le supprime.',
    second: 'Ajoutez d’abord un deuxième point.',
    bend: 'Ce virage est trop serré. Éloignez le point ou tournez moins.',
    full: 'Une goulotte a au plus {n} points. Terminez-la et commencez-en une autre.',
    finish: 'Terminer la goulotte',
  },
  es: {
    drawnChute: 'Canal trazado',
    detail: { drawnChute: 'Traza un canal por puntos en el taller 3D. Sus bordes mantienen la bola en la pista.' },
    start: 'Coloca el primer punto del canal. Re Pág, Av Pág o Mayús + rueda cambia su altura.',
    next: 'Puntos: {n}. Añade otro o pulsa Intro para terminar. Retroceso o un toque en el último punto lo quita.',
    second: 'Añade primero un segundo punto.',
    bend: 'Esta curva es demasiado cerrada. Aleja el punto o gira menos.',
    full: 'Un canal tiene como máximo {n} puntos. Termina este y empieza otro.',
    finish: 'Terminar el canal',
  },
};
