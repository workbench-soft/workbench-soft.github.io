import type { ProgressBackupText } from '../../../progress-backup-copy.ts';

export default {
  checking: 'Comprobando el progreso guardado…',
  failed: 'Falló la operación con el progreso.',
  roomRemains: '{message} El progreso de la sala sigue disponible.',
  interrupted: 'Una importación interrumpida está lista para reintentarse. Confirma para terminar de combinar.',
  ready: 'Las copias de progreso están listas.',
  recoveryUnavailable:
    'No se puede recuperar el progreso guardado. Revisa el almacenamiento del dispositivo y vuelve a intentarlo.',
  importUnfinished:
    'La importación del progreso no terminó. Resuelve el error de almacenamiento y vuelve a intentarlo: {error}',
  storageUnavailable: 'almacenamiento no disponible',
  someRemain: 'Puede quedar parte del progreso local. {error}',
  retryStorage: 'Revisa el almacenamiento del dispositivo y vuelve a intentarlo.',
  noLocks:
    'Este navegador no puede coordinar el borrado del progreso entre pestañas. Actualiza el navegador y vuelve a intentarlo. Exporta el progreso y los proyectos antes de borrar los datos del sitio en los ajustes del navegador.',
  invalidBackup: 'Copia de progreso no compatible o no válida',
  invalidCompletions: 'Misiones completadas no válidas en la copia',
  invalidMissionVersion: 'Versión de misión no válida en la copia',
  duplicateResult: 'Resultado de campaña duplicado',
  tooLarge: 'La copia de progreso supera los 5 MB',
  pendingImport: 'Termina la importación pendiente antes de importar otro archivo.',
  invalidMission: 'Misión completada no válida',
  invalidVersions: 'Versiones de finalización no válidas',
  invalidVersion: 'Versión de finalización no válida',
  duplicateVersion: 'Versión de finalización duplicada',
  mismatchedMission: 'Las misiones completadas no coinciden',
  invalidLegacy: 'Historial antiguo de campaña no válido',
} satisfies ProgressBackupText;
