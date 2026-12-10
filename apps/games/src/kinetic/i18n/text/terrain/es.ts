import type en from './en.ts';

export default {
  wall: 'Dentro de una pared. Mueve la pieza a un espacio libre.',
  noBuild: 'Zona prohibida. Las piezas no van en el área rayada.',
  buildOnly: 'Construye solo dentro de las áreas marcadas.',
  socketOnly: 'En esta misión, las piezas van solo en los nichos.',
  socketKind: 'Este nicho admite: {kinds}.',
  socketTaken: 'Este nicho ya tiene una pieza. Quítala primero.',
  adjustRange: 'Esta pieza solo gira o se desliza dentro de su rango marcado.',
  unused: {
    one: 'Usa todas las piezas antes de ejecutar: queda {n} pieza.',
    few: 'Usa todas las piezas antes de ejecutar: quedan {n} piezas.',
    many: 'Usa todas las piezas antes de ejecutar: quedan {n} piezas.',
    other: 'Usa todas las piezas antes de ejecutar: quedan {n} piezas.',
  },
  socketEmpty: 'Llena el nicho marcado antes de ejecutar.',
  hazard: 'La bola tocó una zona de peligro. Cambia la ruta y vuelve a ejecutar.',
  gateOrder: 'La bola pasó por la puerta {gate} demasiado pronto. Pasa las puertas en orden.',
  rejected: 'El servidor rechazó el movimiento: {reason}',
} satisfies typeof en;
