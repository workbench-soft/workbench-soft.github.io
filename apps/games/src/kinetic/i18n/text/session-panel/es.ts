import type { SessionPanelText } from './en.ts';

/** Spanish text for `session-panel-copy.ts`. */
export default {
  undo: 'Deshacer',
  redo: 'Rehacer',
  retained: {
    one: '{n} edición rechazada guardada en local.',
    few: '{n} ediciones rechazadas guardadas en local.',
    many: '{n} ediciones rechazadas guardadas en local.',
    other: '{n} ediciones rechazadas guardadas en local.',
  },
  noneSaved: 'No hay ediciones rechazadas guardadas.',
  readFailed: 'No se pudieron leer las ediciones. Inténtalo de nuevo.',
  rejectedTitle: 'Ediciones rechazadas guardadas',
  loading: 'Cargando…',
  load: 'Cargar ediciones',
  chooseSaved: 'Edición guardada',
  chooseEdit: 'Elige una edición',
  historyAction: 'acción de historial guardada',
  connectionOrPart: 'conexión o pieza',
  reviewHistory: 'Revisar acción del historial',
  reviewRetry: 'Revisar y reintentar',
  original: 'Datos originales (selecciona y copia para guardar una copia)',
  speedSummary: '{speed}×, velocidad y tiempo de simulación',
  timing: 'Tiempo de simulación',
  speed: 'Velocidad de simulación',
  quarter: 'Cuarto de velocidad',
  half: 'Media velocidad',
  normal: 'Velocidad normal',
  double: 'Doble velocidad',
  physics: 'La física se mantiene en 60 pasos fijos por segundo de simulación.',
  stepHelp:
    'Paso avanza 1/60 de segundo en pausa. Las ejecuciones terminan a los 120 segundos activos o simulados. Restablecer vuelve a la edición a velocidad 1×.',
  notice: 'Aviso del taller',
  openAria: 'Abrir misión compartida',
  sharedIntro: 'Abre una misión personalizada verificada sin cuenta. Tu intento queda en este dispositivo.',
  linkLabel: 'Enlace o código de acceso a la misión',
  open: 'Abrir misión',
  secretNote:
    'Si se abrió un enlace aquí, su secreto se quitó de la barra de direcciones. Guarda el enlace original para volver a abrirla.',
} satisfies SessionPanelText;
