import type { SpatialEditorText } from '../../../spatial/spatial-copy.ts';

const es: SpatialEditorText = {
  viewMenu: 'Vista espacial',
  views: { perspective: 'Perspectiva', front: 'Frente', top: 'Arriba', side: 'Lado' },
  viewHint: 'En perspectiva la cámara gira libremente. En una proyección, arrastrar mueve la pieza solo en ese plano.',
  refusals: {
    part: 'Se cruza con {name}. Muévela o elige otro sitio.',
    wall: 'Entra en una pared de la misión. Elige otro sitio.',
    bounds: 'Fuera del espacio de construcción. Acércala al centro.',
  },
  fields: { x: 'X', y: 'Y', z: 'Z (profundidad)', yaw: 'Guiñada', pitch: 'Cabeceo', roll: 'Alabeo' },
  fieldErrors: { number: 'Escribe un número.', range: 'Escribe un valor de {min} a {max}.' },
  heightHandle: 'Arrastra X, Y o Z en la pieza seleccionada para moverla en un eje. Mayús + rueda cambia la altura.',
  depthCut: 'Corte en profundidad',
  describe: '{name}: altura {height}, profundidad {depth}, orientación: {direction}.',
  upright: 'en vertical, hacia arriba o abajo',
  directions: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
  keys: 'Las flechas mueven en X y Z. Re Pág y Av Pág cambian la altura. R, T e Y giran en torno a X, Y y Z; Mayús gira al revés, Alt quita el paso de 15°.',
};

export default es;
