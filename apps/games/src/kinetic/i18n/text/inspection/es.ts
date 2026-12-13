import type en from './en.ts';

export default {
  noSignal: 'Sin señal digital.',
  changed: 'La simulación cambió. Vuelve a capturar la ejecución actual.',
  partGone: 'Esta pieza ya no está disponible. Selecciona otra pieza.',
  interrupted: 'Conexión interrumpida. Vuelve a conectarte para seguir inspeccionando.',
  off: 'Desactivada. Actívala para inspeccionar la física real sin cambiar tu máquina.',
  reconnect: 'Vuelve a conectarte para seguir con la inspección en vivo.',
  unsupported: 'La inspección en vivo no está disponible en esta sala. Vuelve a conectarte para comprobarlo.',
  select: 'Selecciona una pieza para inspeccionar su movimiento, contactos y señal.',
  hidden: 'La inspección se pausa mientras esta página está oculta.',
  active: 'Inspección en vivo activa. Las lecturas se actualizan hasta cuatro veces por segundo.',
  waiting: 'Esperando el estado de simulación actual de la pieza seleccionada…',
  removed: 'Pieza eliminada',
} satisfies typeof en;
