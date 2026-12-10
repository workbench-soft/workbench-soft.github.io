import type en from './en.ts';

export default {
  requestFailed: 'La solicitud del perfil falló ({status}).',
  progressUnavailable: 'El progreso del perfil no está disponible.',
  invalidProfile: 'Respuesta de perfil no válida.',
  enterCode: 'Escribe el código de transferencia completo.',
  invalidIdentity: 'Identidad de perfil no válida.',
  invalidDeletion: 'Confirmación de borrado del perfil no válida.',
  invalidTransfer: 'Respuesta de transferencia no válida.',
  linkChanged: 'El vínculo del taller o la sesión del perfil cambió. Actualiza y vuelve a intentarlo.',
  unlinkUnavailable: 'No se puede desvincular el taller ahora ({status}).',
  invalidUnlink: 'Respuesta de desvinculación del taller no válida.',
  invalidLink: 'Respuesta de vinculación del taller no válida.',
  linkLimit: 'Se alcanzó el límite de vínculos de talleres o perfiles. Los vínculos existentes siguen disponibles.',
  alreadyLinked: 'El taller ya está vinculado o la sesión del perfil cambió. Actualiza y vuelve a intentarlo.',
  linkUnavailable: 'No se puede vincular el taller ahora ({status}).',
} satisfies typeof en;
