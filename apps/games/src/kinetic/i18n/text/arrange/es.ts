import type { ArrangeText } from '../../../arrange-copy.ts';

export default {
  changed: 'La selección o el taller cambió. Revísalo antes de volver a ordenar.',
  sent: 'Orden de la selección enviado.',
  notSent: 'No se envió el orden. Revisa la selección e inténtalo de nuevo.',
  moveCancelled: 'Movimiento cancelado antes de ordenar la selección.',
  reconnect: 'Vuelve a conectarte para ordenar piezas.',
  waitRun: 'Espera a que se guarde la acción de simulación antes de ordenar piezas.',
  resetRun: 'Reinicia la simulación antes de ordenar piezas.',
  viewOnly: 'Los miembros de solo lectura no pueden ordenar piezas.',
  select: 'Selecciona piezas editables para ordenar.',
  unsupported: 'Las herramientas de orden no están disponibles en esta sala. Vuelve a conectarte para comprobarlo.',
  unavailable: 'No se puede ordenar esta selección.',
  waitEdit: 'Espera a que se guarde la edición antes de ordenar piezas.',
  left: 'Bordes izquierdos',
  center: 'Centros horizontales',
  right: 'Bordes derechos',
  top: 'Bordes superiores',
  middle: 'Centros verticales',
  bottom: 'Bordes inferiores',
} satisfies ArrangeText;
