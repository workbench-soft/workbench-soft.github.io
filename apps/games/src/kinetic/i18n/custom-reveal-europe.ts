import type { RevealText } from '../custom-reveal-copy.ts';

/** Russian, German, French and Spanish text for `custom-reveal-copy.ts`. */
export const revealEurope: Record<'ru' | 'de' | 'fr' | 'es', RevealText> = {
  ru: {
    legend: 'Помощь игрокам',
    label: 'Игроки могут открыть',
    none: 'Ничего, подсказка и решение остаются скрытыми',
    hint: 'Подсказку',
    solution: 'Подсказку и полное решение',
    help: 'Игроки сами решают, когда открыть. Сервер проверяет общее решение перед публикацией версии.',
    showHint: 'Показать подсказку автора',
    loadSolution: 'Загрузить решение автора',
    loaded: 'Решение автора загружено. Проверьте или измените его.',
  },
  de: {
    legend: 'Hilfe für Spieler',
    label: 'Spieler können aufdecken',
    none: 'Nichts, Hinweis und Lösung bleiben privat',
    hint: 'Den Hinweis',
    solution: 'Den Hinweis und die ganze Lösung',
    help: 'Spieler entscheiden, wann sie es öffnen. Der Server prüft eine geteilte Lösung vor der Veröffentlichung.',
    showHint: 'Hinweis des Autors zeigen',
    loadSolution: 'Lösung des Autors laden',
    loaded: 'Die Lösung des Autors ist geladen. Teste oder ändere sie.',
  },
  fr: {
    legend: 'Aide aux joueurs',
    label: 'Les joueurs peuvent révéler',
    none: 'Rien, l’indice et la solution restent privés',
    hint: 'L’indice',
    solution: 'L’indice et la solution complète',
    help: 'Les joueurs choisissent quand l’ouvrir. Le serveur rejoue une solution partagée avant de publier la révision.',
    showHint: 'Afficher l’indice de l’auteur',
    loadSolution: 'Charger la solution de l’auteur',
    loaded: 'La solution de l’auteur est chargée. Teste-la ou modifie-la.',
  },
  es: {
    legend: 'Ayuda para jugadores',
    label: 'Los jugadores pueden revelar',
    none: 'Nada, la pista y la solución siguen privadas',
    hint: 'La pista',
    solution: 'La pista y la solución completa',
    help: 'Los jugadores eligen cuándo abrirla. El servidor reproduce una solución compartida antes de publicar la revisión.',
    showHint: 'Mostrar la pista del autor',
    loadSolution: 'Cargar la solución del autor',
    loaded: 'La solución del autor está cargada. Pruébala o cámbiala.',
  },
};
