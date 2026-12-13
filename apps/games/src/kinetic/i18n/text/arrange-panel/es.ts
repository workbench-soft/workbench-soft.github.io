import type en from './en.ts';

export default {
  summary: 'Organizar la selección',
  selected: 'Seleccionadas: {n}. Las conexiones conservan sus ajustes y longitudes en reposo originales.',
  align: 'Alinear piezas',
  alignNote: 'Alinea dos o más piezas con los bordes o el centro de la selección.',
  spaced: 'Centros espaciados por igual',
  horizontal: 'En horizontal',
  vertical: 'En vertical',
  spacedNote: 'Selecciona al menos tres piezas. El primer y el último centro no se mueven.',
  rotationNote:
    'Un giro mueve toda la selección a la vez. Si alguna pieza sale del área de trabajo, se rechaza la acción completa.',
  cancelled: 'La selección cambió. Se canceló el giro no enviado.',
  rotateLeft: 'Girar la selección 15 grados en sentido antihorario',
  rotateRight: 'Girar la selección 15 grados en sentido horario',
  badAngle: 'Introduce un ángulo decimal finito sin separadores de miles.',
  limited: 'Ángulo limitado a {deg}°. ',
  angle: 'Girar (grados)',
  rotate: 'Girar selección',
  rotateHelp:
    'Gira alrededor del centro de la selección. R: 15° en sentido horario; Mayús+R: 15° en sentido antihorario. Los ángulos decimales se limitan a −360°…360°. Arrastra el tirador redondo en el lienzo; mantén Mayús para pasos de 15°. Esc cancela.',
} satisfies typeof en;
