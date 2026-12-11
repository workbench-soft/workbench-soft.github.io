import type en from './en.ts';

export default {
  draftName: 'Borrador local',
  draftChanged: 'El borrador cambió. Actualiza y vuelve a intentarlo.',
  limit: 'Se alcanzó el límite de borradores locales. Exporta y elimina primero un borrador antiguo.',
  closeTabs:
    'Cierra otras pestañas de Kinetic y vuelve a abrir los proyectos locales para terminar de actualizar el almacenamiento.',
  damaged: 'Los datos del proyecto están dañados o usan una versión no compatible.',
  changedOrFailed: 'El proyecto cambió o no se pudo actualizar. Actualiza y vuelve a intentarlo.',
  noRecovery: 'No hay ninguna edición intentada que recuperar.',
  currentUnavailable: 'El diseño actual no está disponible.',
  projectChanged: 'El proyecto cambió. Actualiza y vuelve a intentarlo.',
  recovered: '{name} recuperado',
  loading: 'Cargando proyectos locales…',
  backupsUnavailable:
    'Las copias de seguridad de planos no están disponibles. Los proyectos locales siguen disponibles.',
  storageUnavailable: 'El almacenamiento de proyectos locales no está disponible.',
  finishSaving: 'Termina de guardar o recupera tu edición intentada antes de volver a editar.',
  savingFailed: 'El guardado local no terminó. Tu edición intentada está disponible en Proyectos locales.',
  displayFailed: 'No se pudo mostrar el diseño guardado. Vuelve a abrir el proyecto local para recuperarlo.',
  finishContinue: 'Termina de guardar o recupera tu edición intentada antes de continuar.',
  resetFirst: 'Reinicia la simulación antes de cambiar el plano.',
  opening: 'Abriendo el proyecto local…',
  localOnly: 'Solo local',
  unavailable: 'Proyecto local no disponible',
  chooseAnother: 'Elige o recupera otro proyecto local. No se abrió ningún taller en línea.',
  stayOnDevice:
    'Las ediciones y los resultados de práctica se quedan en este dispositivo. Exporta una copia de seguridad para tener otra copia.',
  refreshFailed: 'No se pudo actualizar este proyecto local. Exporta su copia guardada antes de volver a abrirlo.',
  status: 'Proyecto local',
} satisfies typeof en;
