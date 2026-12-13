import type { LocalBackupText } from '../../../local-backup-copy.ts';

export default {
  invalidAutosave: 'Autoguardado no válido',
  invalidAutosaveRoom: 'Sala de autoguardado no válida',
  loading: 'Cargando la recuperación local…',
  saved: 'Copia de recuperación local guardada.',
  none: 'Aún no hay copia de recuperación local.',
  failed: 'Falló el autoguardado local. La sala en línea no se ve afectada.',
  invalidDesign: 'Diseño no válido; la recuperación local no se actualizó.',
  autosaveName: 'Autoguardado del taller {room}',
  tooLarge: 'Archivo de plano demasiado grande',
  invalidId: 'ID de copia no válido',
  limit: 'Límite de copias alcanzado. Exporta y elimina primero una copia antigua.',
  notReady: 'El taller no está listo',
  checkpointEditor: 'Conéctate como editor para guardar un punto de control.',
  checkpointName: 'Punto de control · {title}',
  freeWorkshop: 'Taller libre',
} satisfies LocalBackupText;
