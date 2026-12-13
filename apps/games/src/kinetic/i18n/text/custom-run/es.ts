import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  checking: 'Comprobando apoyos cercanos…',
  simulating: 'Simulando tu construcción…',
  solved: forms('¡Resuelto en local en {n} tick!', '¡Resuelto en local en {n} ticks!'),
  trivial: 'Desafío no válido: la escena inicial ya gana.',
  missed: 'No has llegado al objetivo. Ajusta tu construcción y vuelve a intentarlo.',
  cancelled: 'Simulación cancelada. Tu construcción no ha cambiado.',
  autoSave: 'Los cambios se guardan automáticamente en este dispositivo.',
  savingRecovery: 'Guardando la recuperación…',
  recoverySaved: 'Recuperación guardada en este dispositivo.',
  notSaved: 'Recuperación no guardada. {detail}',
} satisfies typeof en;
