import type { WorkshopActionsText } from '../../../workshop-actions-copy.ts';

export default {
  poseRange: 'La posición o la rotación está fuera del rango admitido.',
  poseLimit: 'La pieza no puede moverse más en esa dirección.',
  newMissionLocal:
    '¿Empezar una misión nueva en este proyecto local? Sustituye el diseño actual. Las versiones anteriores se pueden recuperar.',
  newMissionShared: '¿Empezar una misión nueva? Sustituye el plano compartido para todos.',
  pressChanged: 'Cambió el estado de la ejecución o del control. Revisa el estado actual.',
  pressSent: 'Pulsación enviada al servidor.',
  pressNotSent: 'Pulsación no enviada.',
  builder: 'Constructor {id}',
  emptyFavorites: 'Aún no hay favoritos. Elige «Todas las piezas» y marca una con la estrella.',
  emptyRecent: 'Aún no hay piezas recientes. Elige «Todas las piezas» y selecciona una.',
  emptyMatch: 'No hay piezas que coincidan. Cambia los filtros.',
  pasteTooLarge: 'El texto de la selección es demasiado grande. No superes 128 KiB de texto UTF-8.',
  pasteUnreadable: 'Lo pegado no es una selección de Kinetic compatible.',
  pasteChanged: 'El texto de la selección cambió. Revísalo antes de pegar.',
  pasteReading: 'Leyendo la selección del portapapeles…',
  pasteCancelled: 'Pegado cancelado porque cambió la selección, el taller o la vista. Inténtalo de nuevo.',
  pasteUnavailable: 'No hay acceso al portapapeles. Pega abajo el texto de la selección y elige «Pegar texto».',
} satisfies WorkshopActionsText;
