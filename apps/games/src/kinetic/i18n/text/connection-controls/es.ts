import type en from './en.ts';

export default {
  connectTo: 'Conectar a {port}',
  disconnectAll: 'Quitar todos los enlaces de la pieza elegida',
  wires: 'Cables',
  output: 'Salida elegida',
  drives: 'Transmisiones',
  ropes: 'Cuerdas',
  hoses: 'Mangueras de aire',
  welds: 'Uniones rígidas',
  overlap: {
    one: '{n} pieza superpuesta resaltada. Revisa si hay choques no deseados antes de ejecutar.',
    few: '{n} piezas superpuestas resaltadas. Revisa si hay choques no deseados antes de ejecutar.',
    many: '{n} piezas superpuestas resaltadas. Revisa si hay choques no deseados antes de ejecutar.',
    other: '{n} piezas superpuestas resaltadas. Revisa si hay choques no deseados antes de ejecutar.',
  },
  hoist: 'El polipasto necesita dos cargas distintas bajo sus puertos izquierdo y derecho, a su longitud de conexión.',
  rope: 'Una cuerda no es válida o supera su longitud máxima. Acerca sus extremos.',
  transmission: 'Algunos engranajes o poleas están fuera de alcance. Ajusta su separación antes de ejecutar.',
  picker: 'Conexiones de la pieza elegida',
  choose: 'Elige una conexión',
  remove: 'Quitar la conexión elegida',
} satisfies typeof en;
