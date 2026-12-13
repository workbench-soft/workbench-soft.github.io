import type en from './en.ts';

export default {
  bestResult: 'Mejor resultado de práctica',
  bestRun: 'Mejor intento de práctica: {s} segundos. Primero cuentan menos piezas; el tiempo desempata.',
  noParts: 'No se usaron piezas colocadas por el jugador.',
  personal: 'Estos resultados son personales. La verificación de la sala la hace el servidor.',
  saved: 'Punto de control guardado en este dispositivo.',
  saveFailed: 'No se pudo guardar el punto de control.',
  summary: 'Intentos y diseño guardado',
  attempts: {
    one: '{n} intento registrado',
    few: '{n} intentos registrados',
    many: '{n} intentos registrados',
    other: '{n} intentos registrados',
  },
  hints: { one: '{n} pista usada', few: '{n} pistas usadas', many: '{n} pistas usadas', other: '{n} pistas usadas' },
  best: {
    one: 'Mejor diseño logrado: {n} pieza colocada.',
    few: 'Mejor diseño logrado: {n} piezas colocadas.',
    many: 'Mejor diseño logrado: {n} piezas colocadas.',
    other: 'Mejor diseño logrado: {n} piezas colocadas.',
  },
  unavailable: 'El historial de intentos no está disponible en este dispositivo.',
  retry:
    'Reintentar conserva tu plano. El autoguardado local mantiene los cambios confirmados; las copias con nombre guardan un punto de control.',
  replay: 'Repetir este diseño',
  save: 'Guardar un punto de control',
  open: 'Abrir puntos de control',
} satisfies typeof en;
