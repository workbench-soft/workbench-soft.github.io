import type { EditNoticesText } from '../../../edit-notices-copy.ts';

export default {
  moveUnavailable: 'Mover grupos no está disponible en esta sala. Vuelve a conectarte antes de intentarlo.',
  historyUnavailable: 'Deshacer y rehacer no están disponibles en esta sala. Vuelve a conectarte antes de intentarlo.',
  groupUnavailable: 'Editar grupos no está disponible en esta sala. Vuelve a conectarte antes de intentarlo.',
  groupActionsUnavailable:
    'Duplicar y borrar grupos no está disponible en esta sala. Vuelve a conectarte antes de intentarlo.',
  fitted: 'Escena centrada con el zoom mínimo. Desplaza la vista para ver piezas lejanas.',
  outside: 'Toda la selección debe caber en el taller. Mueve la vista o las piezas originales e inténtalo de nuevo.',
  noFit:
    'No se puede añadir toda la selección con las piezas disponibles, las reglas de conexión o los límites de la escena.',
  notQueued: 'No se pudo poner en cola el cambio de selección. Espera a la sincronización e inténtalo de nuevo.',
} satisfies EditNoticesText;
