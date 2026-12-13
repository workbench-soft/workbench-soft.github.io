import type { WorkbenchNoticeText } from '../../../workbench-notice-copy.ts';

export default {
  connecting: 'Conectando con la sala. Vuelve a intentarlo cuando esté conectada.',
  helpFailed: 'No se pudo cargar la ayuda. Revisa la conexión y vuelve a abrir Ayuda.',
  moveBeforeMode: 'Movimiento cancelado antes de cambiar el modo de simulación.',
  moveResized: 'Movimiento cancelado porque el banco de trabajo cambió de tamaño.',
  offline: 'SIN CONEXIÓN',
  fixLinks: 'ARREGLA LOS ENLACES',
  phases: { edit: 'EDICIÓN', running: 'EN MARCHA', paused: 'EN PAUSA', victory: 'VICTORIA', timeout: 'TIEMPO AGOTADO' },
  run: 'Poner en marcha',
  resume: 'Reanudar',
  runAgain: 'Ejecutar otra vez',
  checkingProfile: 'Comprobando el perfil…',
  profileUnavailable: 'Perfil no disponible. Vuelve a intentarlo.',
  invalidShare: 'Introduce un enlace de misión o un código de acceso válido.',
} satisfies WorkbenchNoticeText;
