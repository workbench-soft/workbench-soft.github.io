import type en from './en.ts';

export default {
  slowRun: 'Simulación en pausa porque este dispositivo se quedó atrás. Reanuda para seguir desde el paso guardado.',
  otherMission:
    'Este proyecto usa otra misión o versión de física. Puedes exportar o editar su diseño sin riesgo; elige una misión actual antes de ejecutarlo.',
  fixedParts:
    'Este diseño no cumple las piezas fijas, el inventario o las reglas de conexión de la misión. Expórtalo o elige una misión nueva antes de ejecutarlo.',
  incompatible: 'La ejecución guardada no es compatible. Tu plano está intacto. Empieza una ejecución nueva.',
  restoredPaused: 'Ejecución local restaurada en pausa en su último punto de control.',
  notRestored:
    'No se pudo restaurar la ejecución guardada. Tu plano está intacto; duplica este proyecto para empezar de nuevo.',
  reloadFirst: 'Recarga o duplica el proyecto antes de guardar otra ejecución.',
  otherTab: 'Otra pestaña guardó la ejecución de este proyecto. Recarga para recuperar su último punto de control.',
  suspended: 'Simulación en pausa porque esta pestaña se suspendió. Reanuda cuando quieras.',
  changed: 'La simulación cambió. Revisa su estado actual y vuelve a intentarlo.',
  actionGone: 'Esa acción de simulación ya no está disponible.',
  resetFirst: 'Reinicia esta ejecución antes de volver a ponerla en marcha.',
  switchGone: 'Esa acción de interruptor ya no está disponible.',
  notSaved: 'No se pudo guardar la acción de simulación.',
  waitSaved: 'Espera a que termine la acción de simulación guardada.',
} satisfies typeof en;
