import type en from './en.ts';

export default {
  discarded: 'Ángulo de vista previa sin terminar descartado. ',
  place: 'Coloca {name}: haz clic o toca el tablero, o pulsa Colocar.',
  link: 'Selecciona dos piezas para conectarlas.',
  pan: 'Arrastra para desplazar. Arrastra con el botón central para girar la vista 3D.',
  select:
    'Arrastra para mover o seleccionar con un recuadro. Mayús+clic añade piezas. Arrastra con el botón central para girar la vista 3D.',
  panTouch: 'Arrastra para mover la vista. Usa dos dedos para el zoom.',
  selectTouch: 'Arrastra una pieza para moverla. Usa dos dedos para el zoom.',
} satisfies typeof en;
