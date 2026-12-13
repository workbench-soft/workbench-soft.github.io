import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  heading: 'Tus talleres',
  intro: 'Retoma una construcción guardada, recupera un plano local o construye libremente en el taller compartido.',
  openFree: 'Abrir taller libre',
  openSaved: 'Abrir planos guardados',
  free: 'Taller libre',
  current: 'Taller actual',
  resume: 'Retomar',
  empty: 'Los enlaces de tus talleres guardados aparecen aquí al conectarte.',
  viewer: 'Misión verificada de solo lectura',
  access: 'Acceso de espectador · Solo lectura',
  remixOf: 'Remix de la revisión: {id}',
  summary: forms(
    'Destino de entrega: ({x}, {y}). Máximo {n} segundo. Presupuesto de piezas: {budget}.',
    'Destino de entrega: ({x}, {y}). Máximo {n} segundos. Presupuesto de piezas: {budget}.',
  ),
  stock: 'Stock de piezas disponible',
  askOwner:
    'Pide al propietario un enlace de jugador para construir. El acceso de espectador nunca incluye la solución privada.',
  close: 'Cerrar la misión',
} satisfies typeof en;
