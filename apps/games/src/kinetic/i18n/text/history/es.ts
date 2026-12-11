import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
    'Los proyectos locales usan versiones guardadas. Abre Proyectos locales para restaurar una versión anterior.',
  reconnect: 'Vuelve a conectarte para usar tu historial de ediciones.',
  membership: 'El historial de ediciones requiere ser miembro de la sala.',
  viewer: 'Los espectadores no pueden deshacer ni rehacer ediciones.',
  runBlocked: 'Espera a la acción de simulación guardada antes de usar el historial.',
  reset: 'Reinicia la simulación antes de deshacer o rehacer.',
  unsupported: 'Deshacer y rehacer no están disponibles en esta sala. Vuelve a conectarte para comprobarlo.',
  storageError: 'El almacenamiento local de ediciones no está disponible. Recarga antes de usar el historial.',
  storageLoading: 'Abriendo el almacenamiento local de ediciones antes de usar el historial.',
  pending: 'Espera a que se confirme la edición pendiente antes de usar el historial.',
  waiting: 'Esperando tu historial de ediciones guardado.',
  undo: 'Deshacer',
  redo: 'Rehacer',
  nothingUndo: 'No hay nada que deshacer en tu historial guardado.',
  nothingRedo: 'No hay nada que rehacer en tu historial guardado.',
  limitsUndo: 'Deshacer no puede restaurar este cambio dentro de los límites actuales de la escena.',
  limitsRedo: 'Rehacer no puede restaurar este cambio dentro de los límites actuales de la escena.',
  changedUndo: 'Deshacer no está disponible porque estas piezas o conexiones cambiaron.',
  changedRedo: 'Rehacer no está disponible porque estas piezas o conexiones cambiaron.',
  undoSteps: forms('{n} paso para deshacer', '{n} pasos para deshacer'),
  redoSteps: forms('{n} paso para rehacer', '{n} pasos para rehacer'),
  title: 'Tu historial de ediciones',
  changed: 'Tu historial guardado cambió. Revisa la última acción antes de volver a intentarlo.',
} satisfies typeof en;
