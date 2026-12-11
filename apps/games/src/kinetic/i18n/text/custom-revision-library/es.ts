import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  summary: 'Tus misiones privadas verificadas',
  intro: 'Busca por nombre las revisiones que ya verificaste. Siguen privadas hasta que crees un enlace de jugador.',
  refresh: 'Actualizar la biblioteca de misiones privadas',
  load: 'Cargar revisiones guardadas',
  select: 'Elige una revisión guardada',
  selected: 'Revisión privada elegida',
  budget: 'Presupuesto de piezas del jugador: {n}',
  download: 'Descargar el desafío para jugadores',
  loading: 'Cargando revisiones guardadas…',
  opening: 'Cargando la misión elegida…',
  loaded: forms('{n} revisión verificada cargada.', '{n} revisiones verificadas cargadas.'),
  none: 'Aún no hay misiones privadas verificadas.',
  downloaded: 'Desafío para jugadores descargado sin la referencia privada.',
} satisfies typeof en;
