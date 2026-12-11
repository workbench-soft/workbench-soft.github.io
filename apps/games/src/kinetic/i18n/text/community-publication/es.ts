import type en from './en.ts';

export default {
  states: {
    pending: 'Pendiente de moderación',
    approved: 'Aprobada, visible en la comunidad',
    flagged: 'Oculta hasta nueva moderación',
    rejected: 'Rechazada, no pública',
    withdrawn: 'Retirada, no pública',
  },
  summary: 'Publicar en la comunidad',
  intro: 'Solo se modera la revisión inmutable elegida. Las referencias y pistas privadas siguen siendo privadas.',
  check: 'Ver estado en la comunidad',
  refresh: 'Actualizar estado en la comunidad',
  status: 'Estado en la comunidad: {state}',
  private: 'Privada, sin enviar',
  expiry: 'Los registros de moderación caducan a los 30 días. Después, un nuevo envío inicia una nueva moderación.',
  confirmLegend: 'Confirmar envío público',
  approvalNote: 'Al aprobarse, este reto exacto, su título y su descripción serán visibles para todos.',
  consent: 'Revisé el texto público y quiero enviar esta revisión.',
  submit: 'Enviar a moderación',
  removeLegend: 'Quitar de la comunidad',
  withdrawNote:
    'Retirarla oculta esta publicación al instante. Su copia en la comunidad y su historial de moderación se borran a los 30 días. Los retos ya descargados no se pueden recuperar.',
  confirmWithdraw: 'Confirmar la retirada de esta publicación.',
  withdraw: 'Retirar de la comunidad',
  checking: 'Comprobando el estado de publicación…',
  updated: 'Estado de publicación actualizado.',
  disabled: 'La publicación en la comunidad no está activada.',
  submitting: 'Enviando la revisión a moderación…',
  received: 'Envío recibido. Consulta el estado de moderación abajo.',
  withdrawing: 'Retirando la publicación…',
  withdrawn: 'Publicación retirada. Tu revisión privada no ha cambiado.',
} satisfies typeof en;
