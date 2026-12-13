import type en from './en.ts';

export default {
  offlineUnsupported:
    'Este navegador no permite reabrir sin conexión. Exporta los proyectos para tener una copia de seguridad.',
  offlinePreparing: 'Preparando archivos para proyectos sin conexión…',
  offlineNotReady:
    'Los archivos sin conexión no están listos. Mantén esta página abierta o vuelve a intentarlo en línea.',
  offlinePending:
    'Hay una actualización sin conexión pendiente. Cierra las pestañas de Kinetic y vuelve a abrir en línea para terminarla.',
  offlineReady: 'Los proyectos locales están listos para reabrirse y ejecutarse sin conexión.',
  offlineIncomplete: 'Los archivos sin conexión están incompletos. Vuelve a abrir en línea para prepararlos.',
  offlineFailed:
    'No se pudieron guardar los archivos sin conexión. La exportación de proyectos locales sigue disponible.',
  rejected: 'Edición rechazada. Tu cambio original se conservó en local.',
  storageReload:
    'El almacenamiento local de ediciones no está disponible. Recarga para recuperar las ediciones pendientes antes de volver a editar.',
  resetFirst: 'Reinicia la simulación antes de cambiar el plano.',
  waitRun: 'Espera a que termine la acción de simulación guardada antes de cambiar el taller.',
  otherTab: 'Otra pestaña tiene una edición pendiente. Vuelve a intentarlo tras la sincronización.',
  storageError: 'El almacenamiento local de ediciones no está disponible. Recarga antes de editar.',
  protocol: 'El protocolo de edición de la sala no está disponible. Vuelve a conectarte antes de editar.',
  waiting: 'Esperando el almacenamiento local de comandos o la edición anterior. Vuelve a intentarlo.',
  notQueued: 'No se pudo poner en cola la edición. Revisa el cambio y vuelve a intentarlo.',
} satisfies typeof en;
