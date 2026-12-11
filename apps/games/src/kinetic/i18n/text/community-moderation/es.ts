import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  title: 'Moderación de la comunidad',
  intro:
    'Comprueba las revisiones exactas de las misiones y las denuncias. Solo las misiones aprobadas aparecen en el catálogo público.',
  refresh: 'Actualizar cola de moderación',
  awaiting: forms('{n} misión pendiente de moderación', '{n} misiones pendientes de moderación'),
  none: 'No hay misiones pendientes de moderación.',
  flagged: 'Denunciada, oculta',
  pending: 'Pendiente',
  reports: forms('{n} denuncia', '{n} denuncias'),
  inspect: 'Inspeccionar misión',
  inspectLabel: 'Inspeccionar {title}',
  loading: 'Cargando la cola de moderación…',
  checking: 'Comprobando la revisión inmutable de la misión…',
  deciding: 'Enviando la decisión…',
  approved: 'Misión aprobada para el catálogo de la comunidad.',
  rejected: 'Misión rechazada. Sigue siendo privada.',
  detail: {
    label: 'Inspeccionar misión para moderación',
    revision: 'Revisión: {id}',
    remix: 'Remix de la revisión: {id}',
    flagged: 'Oculta tras denuncias',
    pending: 'Esperando la primera moderación',
    concerns: 'Problemas denunciados ({n})',
    noReports: 'Sin denuncias.',
    scene: 'Escena inicial y objetivo',
    objective: 'Entregar en ({x}, {y}) en {seconds} s. Presupuesto de piezas: {budget}.',
    stock: 'Piezas disponibles',
    legend: 'Moderar esta revisión exacta',
    confirm: 'Revisé el texto público, la misión y las denuncias.',
    approve: 'Aprobar para la comunidad',
    reject: 'Rechazar misión',
    back: 'Volver a la cola de moderación',
  },
} satisfies typeof en;
