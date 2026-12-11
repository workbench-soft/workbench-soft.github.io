import type en from './en.ts';

export default {
  manage: 'Gestionar el uso compartido de la misión',
  note: 'Los enlaces dan acceso a esta revisión exacta durante siete días. La solución de referencia sigue privada.',
  legend: 'Compartir una revisión verificada',
  revision: 'Revisión que compartir',
  mode: 'Modo de acceso',
  options: {
    player: 'Jugador: construir y probar en local',
    viewer: 'Espectador: solo ver',
    editor: 'Editor: crear un remix privado',
  },
  modes: { player: 'jugador', viewer: 'espectador', editor: 'editor' },
  generate: 'Crear o reemplazar el enlace de {mode}',
  revoke: 'Revocar el enlace de {mode}',
  copy: 'Copia este enlace de {mode}',
  expires: 'Caduca el {time}.',
  keep: 'Guarda este enlace en un lugar seguro. El servidor no lo guarda en texto plano.',
  generating: 'Creando el enlace de {mode}…',
  revoking: 'Revocando el acceso…',
  ready: 'Enlace listo. Cualquier enlace anterior para esta revisión y modo ya no vale.',
  revoked: 'Enlace revocado. Las copias ya descargadas se conservan.',
  editorRegion: 'Editor de misión compartida',
  editorIntro:
    'Acceso de editor · Crea tu propio borrador privado a partir de tu construcción. La misión original no se puede cambiar.',
} satisfies typeof en;
