import type en from './en.ts';

export default {
  missing: 'Pieza ausente',
  hoseOut: 'Manguera SALIDA AIRE a {name}',
  hoseIn: 'Manguera ENTRADA AIRE desde {name}',
  wireTo: 'Cable a {name}',
  wireFrom: 'Cable desde {name}',
  hoistLeft: 'Puerto de elevación izquierdo a {name}',
  hoistRight: 'Puerto de elevación derecho a {name}',
  weld: 'Unión rígida a {name}',
  rack: 'Cremallera a {name}',
  rope: 'Cuerda ({length} px) a {name}',
  gear: 'Engranaje a {name}',
  belt: 'Correa a {name}',
  spring: 'Resorte a {name}',
  choose: 'Elige una conexión para quitarla.',
} satisfies typeof en;
