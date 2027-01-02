import type { DrawnPathText } from '../../drawn-path-copy.ts';

export const drawnPathEurope: Record<'ru' | 'de' | 'fr' | 'es', DrawnPathText> = {
  ru: {
    drawnChute: 'Рисованный жёлоб',
    detail: { drawnChute: 'Проведи жёлоб через точки в 3D-мастерской. Бортики держат шар на дорожке.' },
    start: 'Поставьте первую точку жёлоба. В виде сверху или в перспективе задайте её высоту над полом.',
    next: 'Точек: {n}. Добавьте ещё одну точку или закончите жёлоб. Backspace или касание последней точки удаляет её.',
    second: 'Сначала добавьте вторую точку.',
    bend: 'Слишком крутой поворот. Отодвиньте точку дальше или поверните меньше.',
    full: 'В жёлобе не больше {n} точек. Закончите этот и начните новый.',
    finish: 'Закончить жёлоб',
    height: 'Высота',
  },
  de: {
    drawnChute: 'Gezeichnete Rinne',
    detail: {
      drawnChute: 'Lege in der 3D-Werkstatt eine Rinne durch deine Punkte. Die Ränder halten eine Kugel in der Bahn.',
    },
    start: 'Setze den ersten Punkt der Rinne. Stelle in der Draufsicht oder Perspektive die Höhe über dem Boden ein.',
    next: 'Punkte: {n}. Setze weitere Punkte oder stelle die Rinne fertig. Rücktaste oder Tippen auf den letzten Punkt entfernt ihn.',
    second: 'Setze zuerst einen zweiten Punkt.',
    bend: 'Diese Kurve ist zu eng. Setze den Punkt weiter weg oder biege weniger ab.',
    full: 'Eine Rinne hat höchstens {n} Punkte. Beende sie und beginne eine neue.',
    finish: 'Rinne fertigstellen',
    height: 'Höhe',
  },
  fr: {
    drawnChute: 'Goulotte tracée',
    detail: {
      drawnChute: 'Trace une goulotte par des points dans l’atelier 3D. Ses rebords gardent la bille sur la piste.',
    },
    start:
      'Placez le premier point de la goulotte. En vue de dessus ou en perspective, réglez sa hauteur au-dessus du sol.',
    next: 'Points : {n}. Ajoutez un autre point ou terminez la goulotte. Retour arrière ou un appui sur le dernier point le supprime.',
    second: 'Ajoutez d’abord un deuxième point.',
    bend: 'Ce virage est trop serré. Éloignez le point ou tournez moins.',
    full: 'Une goulotte a au plus {n} points. Terminez-la et commencez-en une autre.',
    finish: 'Terminer la goulotte',
    height: 'Hauteur',
  },
  es: {
    drawnChute: 'Canal trazado',
    detail: { drawnChute: 'Traza un canal por puntos en el taller 3D. Sus bordes mantienen la bola en la pista.' },
    start: 'Coloca el primer punto del canal. En la vista superior o en perspectiva, ajusta su altura sobre el suelo.',
    next: 'Puntos: {n}. Añade otro punto o termina el canal. Retroceso o un toque en el último punto lo quita.',
    second: 'Añade primero un segundo punto.',
    bend: 'Esta curva es demasiado cerrada. Aleja el punto o gira menos.',
    full: 'Un canal tiene como máximo {n} puntos. Termina este y empieza otro.',
    finish: 'Terminar el canal',
    height: 'Altura',
  },
};
