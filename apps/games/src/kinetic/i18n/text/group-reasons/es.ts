import type en from './en.ts';

export default {
  invalid: 'Selecciona piezas válidas y distintas para esta acción.',
  locked: 'Una pieza seleccionada está bloqueada, falta o cambió. Revisa la selección y vuelve a intentarlo.',
  incompatible: 'La selección contiene conexiones incompatibles.',
  duplicate: 'La selección contiene conexiones duplicadas.',
  wires: 'Duplicar la selección supera el límite de cables de señal.',
  hoses: 'Duplicar la selección supera el límite de mangueras de aire.',
  springs: 'Duplicar la selección supera el límite de resortes.',
  joints: 'Duplicar la selección supera el límite de uniones rígidas.',
  drives: 'Duplicar la selección supera el límite de conexiones de transmisión.',
  ropes: 'Duplicar la selección supera el límite de cuerdas.',
} satisfies typeof en;
