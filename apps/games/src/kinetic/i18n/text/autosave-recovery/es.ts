import type en from './en.ts';

export default {
  summary: 'Recuperación local automática',
  intro: 'Último diseño confirmado del taller público en este dispositivo. Nunca sobrescribe la sala en línea.',
  revision: 'Revisión {rev}',
  parts: { one: '{n} pieza', few: '{n} piezas', many: '{n} piezas', other: '{n} piezas' },
  failed: 'La recuperación falló.',
  export: 'Exportar autoguardado',
  keep: 'Guardar como copia con nombre',
  kept: 'Copia con nombre guardada.',
  confirmFork: '¿Recuperar este diseño en un nuevo taller privado?',
  created: 'Taller creado.',
  fork: 'Recuperar en un taller nuevo',
} satisfies typeof en;
