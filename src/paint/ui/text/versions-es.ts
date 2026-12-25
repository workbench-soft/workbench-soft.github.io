import type { VersionsCopy } from './versions-en';

export const es: VersionsCopy = {
  current: 'Versión actual {0}.',
  help: 'El servidor debe confirmar todos los cambios antes de guardar un punto o restaurar. El servidor solo conserva la versión anterior; exporta para tener una copia duradera.',
  openHelp:
    'Una versión anterior se abre como copia de solo lectura para exportar y sales del proyecto en vivo. Después abre la imagen actual desde los proyectos compartidos guardados.',
  checkpoint: 'Guardar un punto de control',
  checkpointConfirm: 'Guardar y vaciar el historial',
  checkpointHelp:
    'Un punto de control conserva los píxeles y los objetos y empieza una versión compartida nueva. Se borra el historial compartido y los demás deben volver a abrir el proyecto.',
  refresh: 'Actualizar la versión anterior',
  loading: 'Cargando la versión anterior…',
  none: 'No hay una versión anterior en el servidor.',
  beforeResize: 'Versión {0}: antes del cambio de tamaño',
  beforeCheckpoint: 'Versión {0}: antes del punto de control',
  beforeRestore: 'Versión {0}: antes de restaurar',
  version: 'Versión {0}',
  size: '{0} × {1} píxeles. Capas: {2}.',
  expires: 'Copia en el servidor hasta {0}.',
  open: 'Abrir la versión anterior para exportar',
  restore: 'Restaurar esta versión',
  restoreConfirm: 'Reemplazar la imagen compartida',
  restoreHelp:
    'Al restaurar se reemplaza la imagen compartida actual y se borra el historial compartido. Los demás deben abrir la versión nueva. Exporta antes los cambios pendientes.',
  delete: 'Eliminar la copia del servidor',
  deleteConfirm: 'Eliminar la copia para siempre',
  deleteHelp:
    'Esta versión anterior se elimina para siempre del servicio. Expórtala antes. La imagen actual y las copias locales se conservan.',
  draftView: 'Borrador de reemplazo · solo lectura',
  versionView: 'Versión {0} · solo lectura',
  draftHelp:
    'Este es el reemplazo guardado en el dispositivo; el servidor tiene otra imagen. El dibujo y los cambios están desactivados.',
  versionHelp: 'Esta copia anterior solo existe en esta vista. El dibujo y los cambios están desactivados.',
  draftKeep:
    'Exporta esta copia para conservarla. Después comprueba la solicitud en los proyectos compartidos guardados.',
  versionKeep:
    'Exporta esta copia para conservarla. Después abre la imagen actual desde los proyectos compartidos guardados.',
  draftResize: 'Un reemplazo tras el cambio de tamaño está guardado aparte de la imagen original.',
  draftCheckpoint: 'Un reemplazo tras el punto de control está guardado aparte de la imagen original.',
  draftRestore: 'Un reemplazo tras la restauración está guardado aparte de la imagen original.',
  acknowledged: 'El servicio aceptó este reemplazo. Vuelve a conectarte para abrir la versión nueva.',
  rejected:
    'El servicio no aceptó esta solicitud. Exporta el borrador antes de descartarlo. Después puedes conectarte al proyecto actual.',
  unconfirmed:
    'La respuesta del servicio no está confirmada. Exporta el borrador o comprueba la solicitud antes de quitarlo.',
  blocked: 'Este borrador no se puede enviar. Expórtalo antes de descartarlo.',
  openDraft: 'Abrir el borrador para exportar',
  retry: 'Reintentar el reemplazo',
  retryConfirm: 'Enviar el reemplazo',
  retryHelp:
    'Se envía otra vez el mismo reemplazo. Si ya estaba aceptado, el servicio devuelve el resultado. Si no, reemplaza la imagen compartida y vacía el historial, siempre que la versión original siga siendo la actual.',
  discard: 'Descartar el borrador de reemplazo',
  discardConfirm: 'Eliminar solo este borrador',
  discardRejected:
    'Solo se elimina la solicitud rechazada. Exporta las dos copias si hace falta. La copia del servidor se conserva; vuelve a conectarte para abrir la imagen actual.',
  discardHelp:
    'El borrador de reemplazo se elimina de este dispositivo. Expórtalo antes. La imagen original y sus cambios pendientes se conservan.',
  savedHelp:
    'Una copia se abre en solo lectura y no envía nada al servicio. Al reconectar se comprueba tu acceso y se pueden enviar los cambios pendientes.',
  refreshSaved: 'Actualizar proyectos',
  loadingSaved: 'Cargando proyectos…',
  noSaved: 'No hay proyectos compartidos en este dispositivo.',
  access: 'Tu acceso cambió. Abre una copia para conservar tu imagen antes de entrar en otra sesión.',
  commit: 'El servicio rechazó algunos cambios. Abre una copia para conservarlos.',
  network: 'No se pudo conectar con el servicio. Vuelve a conectarte o abre la copia.',
  storage: 'El almacenamiento local tuvo un problema. Exporta una copia de la imagen disponible.',
  generation:
    'El proyecto compartido tiene una versión más nueva tras un cambio de tamaño o una restauración. Esta copia y sus cambios se guardan aparte para exportar.',
  savedVersion: 'Versión guardada {0}, versión actual {1}.',
  openOriginal: 'Abrir la copia original para exportar',
  openCached: 'Abrir la copia para exportar',
  retryChanges: 'Reconectar y reintentar los cambios',
  reconnect: 'Reconectar al proyecto',
  openCurrent: 'Abrir el proyecto compartido actual',
  openCurrentConfirm: 'Abrir la versión actual',
  openCurrentHelp:
    'La última imagen del servidor se abre en una sesión aparte. Esta copia, los cambios pendientes y el borrador siguen disponibles para exportar. Esos cambios no se enviarán.',
  forget: 'Olvidar el proyecto en este dispositivo',
  forgetConfirm: 'Eliminar la copia y los cambios',
  forgetHelp:
    'La copia, los cambios pendientes y el borrador se eliminan de este dispositivo. Exporta copias antes. El proyecto del servidor no cambia.',
};
