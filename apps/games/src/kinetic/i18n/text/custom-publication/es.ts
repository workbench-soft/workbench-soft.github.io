import type en from './en.ts';

export default {
  unavailable: 'La verificación de misiones privadas no está disponible por ahora.',
  retry: 'Volver a comprobar la disponibilidad',
  summary: 'Verificar y guardar una revisión de misión privada',
  intro:
    'Exporta tu borrador de misión privada, resuelve su desafío para jugadores y luego exporta tu intento. Envía ambos archivos a tu perfil actual para que el servidor los verifique. La referencia se guarda en privado y no se comparte con otros jugadores.',
  legend: 'Misión y construcción terminada',
  draft: 'Archivo de borrador de misión privada',
  attempt: 'Archivo de intento exportado',
  submit: 'Verificar y guardar en mi perfil',
  stop: 'Dejar de esperar',
  revisionId: 'ID de la revisión privada verificada',
  note: 'Esto guarda una revisión privada e inmutable. No se comparte automáticamente ni cuenta para la campaña.',
  checking: 'Comprobando los dos archivos de misión…',
  replaying: 'El servidor está reproduciendo tu intento…',
  exists: 'Esta revisión verificada ya existe.',
  saved: 'Revisión privada verificada guardada.',
  stopped: 'Has dejado de esperar. El servidor aún puede terminar la verificación; reintenta tras la pausa.',
} satisfies typeof en;
