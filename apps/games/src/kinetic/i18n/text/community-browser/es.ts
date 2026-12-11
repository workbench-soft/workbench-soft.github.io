import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  title: 'Misiones de la comunidad',
  intro:
    'Juega misiones revisadas y verificadas. Tu construcción y tus puntos de control se quedan en este dispositivo.',
  refresh: 'Actualizar misiones de la comunidad',
  shown: forms('{shown} de {n} misión', '{shown} de {n} misiones'),
  noMatch: 'Ninguna misión coincide con estos filtros.',
  empty: 'Aún no hay misiones de la comunidad aprobadas.',
  opening: 'Abriendo la misión verificada…',
  reporting: 'Enviando la denuncia…',
  result: {
    recorded: 'Denuncia registrada. Misión retirada hasta su moderación.',
    duplicate: 'Ya denunciaste esta misión.',
    unavailable: 'Esta misión ya no está disponible.',
    capacity: 'Límite de denuncias alcanzado. Inténtalo más tarde.',
  },
  meta: forms('{n} pieza · límite de {seconds} s', '{n} piezas · límite de {seconds} s'),
  play: 'Jugar misión',
  playLabel: 'Jugar misión: {title}',
  filters: {
    search: 'Buscar misiones',
    category: 'Categoría de mecanismo',
    allCategories: 'Todas las categorías',
    budget: 'Complejidad (presupuesto de piezas)',
    anyBudget: 'Cualquier presupuesto',
    upTo: forms('Hasta {n} pieza', 'Hasta {n} piezas'),
    duration: 'Duración máxima de la misión',
    anyDuration: 'Cualquier duración',
    within: forms('{n} segundo o menos', '{n} segundos o menos'),
    sort: 'Ordenar misiones',
    newest: 'Más recientes primero',
    title: 'Título A–Z',
    fewest: 'Menos piezas primero',
    shortest: 'Límite más corto primero',
    clear: 'Borrar filtros',
  },
  report: {
    summary: 'Denunciar misión',
    intro: 'Denuncia problemas de seguridad. Las denuncias nuevas pueden ocultar la misión mientras se revisa.',
    reason: 'Motivo de la denuncia',
    choose: 'Elige un motivo',
    submit: 'Enviar denuncia',
    signIn: 'Inicia sesión en tu perfil de invitado para denunciar esta misión.',
  },
  reasons: {
    'unsafe-text': 'Texto peligroso u ofensivo',
    'personal-information': 'Información personal',
    'inappropriate-content': 'Contenido inapropiado',
    other: 'Otro problema de seguridad',
  },
} satisfies typeof en;
