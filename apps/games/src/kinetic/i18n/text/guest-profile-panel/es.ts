import type en from './en.ts';

export default {
  summary: 'Perfil de invitado y transferencia de dispositivo',
  intro:
    'Los logros verificados del perfil se guardan aparte de este dispositivo y del historial compartido del taller.',
  completions: {
    one: '{n} misión completada verificada',
    few: '{n} misiones completadas verificadas',
    many: '{n} misiones completadas verificadas',
    other: '{n} misiones completadas verificadas',
  },
  link: 'Vincular o comprobar este taller',
  joinEditor: 'Únete a este taller como editor para vincular sus créditos ganados.',
  linkedPending: 'Taller vinculado. Los créditos aún se están entregando; vuelve a comprobarlo para confirmar.',
  delivered: 'Créditos del taller entregados.',
  clearExpired: 'Borrar la sesión caducada',
  refresh: 'Actualizar el progreso del perfil',
  revoked: 'Otros dispositivos revocados.',
  signedOut: 'Sesión cerrada.',
  generate: 'Generar código de transferencia',
  codeSection: 'Código de transferencia de un solo uso',
  keepPrivate: 'No compartas este código. Da acceso a este perfil una sola vez y caduca a los diez minutos.',
  codeLabel: 'Código de transferencia (selecciona y copia)',
  revoke: 'Revocar otros dispositivos',
  signOut: 'Cerrar sesión del perfil de invitado',
  confirmSection: 'Confirmar cambio de acceso',
  revokeWarning:
    'Los otros dispositivos y los códigos de transferencia sin usar perderán el acceso. Este dispositivo lo conserva.',
  signOutWarning:
    'Si es tu último dispositivo autorizado, al cerrar sesión puedes perder para siempre el acceso a este perfil de invitado.',
  confirmRevoke: 'Confirmar revocación',
  confirmSignOut: 'Confirmar cierre de sesión',
  cancelAccess: 'Cancelar cambio de acceso',
  delete: 'Eliminar perfil de invitado',
  confirmLegend: 'Confirmar eliminación definitiva del perfil',
  deleteWarning:
    'Se eliminan los logros del perfil, tus misiones publicadas y los vínculos del perfil, y se revocan todos los dispositivos y códigos de transferencia sin usar. El historial compartido y los créditos locales de los talleres se conservan. No se puede deshacer.',
  understand: 'Entiendo que mi perfil de invitado se eliminará para siempre.',
  deleted: 'Eliminación del perfil solicitada. Todos los dispositivos revocados; la limpieza de datos continúa.',
  requestDelete: 'Solicitar eliminación definitiva',
  cancelDelete: 'Cancelar eliminación',
  manage: 'Gestionar el perfil de invitado existente',
  unavailable: 'Los perfiles de invitado no están disponibles ahora.',
  connected: 'Conectado a tu perfil de invitado existente.',
  deleteUnavailable:
    'La eliminación del perfil no está disponible ahora. Usa la opción de contacto de abajo para pedir ayuda.',
  refreshStatus: 'Actualizar el estado del perfil',
  confirmLinkSection: 'Confirmar vínculo del taller',
  linkNote:
    'Los créditos pasados y futuros de este participante irán a este perfil. Puedes desvincular este taller más tarde.',
  confirmLink: 'Confirmar vínculo',
  cancelLink: 'Cancelar vínculo',
  createIntro:
    'Crea un perfil de invitado o introduce un código de un dispositivo autorizado. No es un inicio de sesión en una cuenta.',
  redeemIntro:
    'Introduce un código de transferencia de un solo uso de un dispositivo autorizado para acceder a tu perfil.',
  create: 'Crear perfil de invitado',
  codeFrom: 'Código de otro dispositivo',
  connect: 'Conectar este dispositivo',
  unlinkSummary: 'Desvincular este taller',
  unlinkNote:
    'Deja de enviar a este perfil los futuros créditos del taller. Los créditos ya entregados o en camino se mantienen, igual que el taller y sus créditos locales.',
  confirmUnlinking: 'Confirmar desvinculación',
  stopLink: 'Detener el vínculo actual entre taller y perfil.',
  unlinked: 'Taller desvinculado. Ya no se entregarán créditos futuros.',
  confirmUnlink: 'Confirmar desvinculación',
} satisfies typeof en;
