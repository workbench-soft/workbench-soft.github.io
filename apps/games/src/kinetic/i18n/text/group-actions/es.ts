import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  notReadyLocal: 'El proyecto local no está listo. Vuelve a abrirlo antes de editar esta selección.',
  reconnect: 'Vuelve a conectarte para duplicar o eliminar esta selección.',
  reset: 'Reinicia la simulación antes de duplicar o eliminar una selección.',
  localSaving: 'Espera a que el proyecto local termine de guardarse antes de editar esta selección.',
  localRecover: 'Recupera o vuelve a abrir este proyecto local antes de editar esta selección.',
  membership: 'Las acciones de grupo requieren ser miembro de la sala.',
  viewer: 'Los espectadores no pueden duplicar ni eliminar una selección.',
  unsupported: 'Las acciones de grupo no están disponibles en esta sala. Vuelve a conectarte para comprobarlo.',
  storageError: 'El almacenamiento local de ediciones no está disponible. Recarga antes de editar esta selección.',
  storageLoading: 'Abriendo el almacenamiento local de ediciones antes de editar esta selección.',
  pending: 'Espera a que se confirme la edición pendiente antes de editar esta selección.',
  selectTwo: 'Selecciona al menos dos piezas editables. Las piezas bloqueadas de la misión no se pueden cambiar.',
  duplicateHint: 'Duplicar cada pieza seleccionada y sus conexiones internas.',
  deleteHint: 'Eliminar cada pieza seleccionada y todas sus conexiones.',
  duplicatingLocal: 'Duplicando la selección. Las copias se seleccionan cuando se guarde el proyecto local.',
  deletingLocal: 'Eliminando la selección. Esperando a que se guarde el proyecto local.',
  duplicatingRoom: 'Duplicando la selección. Las copias se seleccionan cuando la sala confirme el cambio.',
  deletingRoom: 'Eliminando la selección. Esperando a que la sala confirme el cambio.',
  duplicated: forms(
    '{n} pieza duplicada. La sala confirmó el cambio.',
    '{n} piezas duplicadas. La sala confirmó el cambio.',
  ),
  moveCancelled: 'Movimiento del grupo cancelado porque cambió una pieza seleccionada o la simulación.',
  moveUnavailable: 'Mover un grupo requiere una sala conectada y editable. Reinicia la simulación para editar.',
} satisfies typeof en;
