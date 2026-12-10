import type { EditToolsText } from './en.ts';

export default {
  rotateLeft: 'Girar 15° a la izquierda',
  rotateRight: 'Girar 15° a la derecha',
  gridSnap: 'Ajustar a la cuadrícula',
  off: 'No',
  gearSnap: 'Ajustar engranaje / cremallera',
  gearTitle: 'La separación de engranajes y cremalleras cercanos tiene prioridad sobre la cuadrícula.',
  gearHelp: 'Alinea engranajes o cremalleras cercanos; conéctalos por separado.',
  selected: {
    one: '{n} pieza seleccionada',
    few: '{n} piezas seleccionadas',
    many: '{n} piezas seleccionadas',
    other: '{n} piezas seleccionadas',
  },
  primaryNamed: 'Principal: {name}',
  primary: 'Principal',
  selectAll: 'Seleccionar editables',
  clearSelection: 'Borrar selección',
  selectMultiple: 'Seleccionar varias piezas',
  partsInSelection: 'Piezas en la selección',
  groupHelp:
    'Mueve, copia, duplica o elimina juntas las piezas seleccionadas. Selecciona una sola pieza para girarla o cambiar sus ajustes y conexiones. Las propiedades de abajo describen la pieza principal.',
} satisfies EditToolsText;
