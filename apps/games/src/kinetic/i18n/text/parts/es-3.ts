import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  pneumaticPiston: [
    'Pistón neumático',
    'La presión del aire extiende un pistón de 10 cm² por su eje derecho, hasta 150 px. Al purgar el aire, un resorte lo devuelve.',
  ],
  pneumaticLift: [
    'Pistón neumático ancho',
    'Un pistón de 20 cm² con 120 px de recorrido y el doble de fuerza. Gíralo hacia arriba para levantar una carga.',
  ],
  manualButton: [
    'Botón de pulso',
    'Púlsalo en marcha o en pausa para emitir un pulso de seis ticks; luego vuelve solo a LOW. Si lo pulsas otra vez, el pulso empieza de nuevo.',
  ],
  offsetLever: ['Palanca desplazada', 'Un brazo derecho largo cae por gravedad alrededor de un eje a la izquierda.'],
  reverseOffsetLever: ['Palanca desplazada inversa', 'Un brazo izquierdo largo cae alrededor de un eje a la derecha.'],
  limitedHinge: ['Bisagra limitada', 'Un brazo con bisagra y un tope mecánico de giro estrecho.'],
  rigidMount: ['Soporte rígido', 'Fija una carga suelta a este soporte en su posición y ángulo actuales.'],
  rigidLift: [
    'Soporte elevador rígido',
    'Suelda una carga suelta al soporte motorizado para levantarla sin que se mueva.',
  ],
  rackRail: [
    'Carro de cremallera',
    'Coloca un piñón junto a la cremallera para convertir el giro en 120 píxeles de recorrido lineal.',
  ],
  slideCarriage: ['Carro libre', 'Se desliza por su eje derecho por gravedad o por fuerzas aplicadas; no puede girar.'],
  linearPusher: ['Empujador lineal', 'Empuja por su eje derecho, hasta 150 píxeles, con una fuerza de motor limitada.'],
  liftingCarriage: [
    'Carro elevador pesado',
    'Un actuador lineal más lento y más fuerte. Gíralo hacia arriba para levantar.',
  ],
  reversibleWinch: [
    'Torno reversible',
    'Conecta una señal: HIGH recoge, LOW suelta y sin cable el tambor se queda quieto. Hasta 180 px de cable extra, con un tope de 480 px.',
  ],
  lightWinch: ['Torno rápido', 'Recoge una cuerda a hasta 100 px/s con una fuerza máxima de 45 N.'],
  heavyWinch: ['Torno pesado', 'Recoge una cuerda a hasta 50 px/s con una fuerza máxima de 160 N.'],
  liftingBlock: [
    'Polea de contrapeso',
    'Cuelga dos cargas sueltas bajo sus dos puertos. La más pesada levanta la más ligera en proporción 1:1.',
  ],
  softSpring: [
    'Anclaje de resorte suave',
    'Conéctalo a una carga suelta. La longitud de reposo se fija al conectar; la frecuencia y la amortiguación rigen la compresión y el estiramiento.',
  ],
  stiffSpring: [
    'Anclaje de resorte rígido',
    'Conéctalo a una carga suelta. La longitud de reposo se fija al conectar; la frecuencia y la amortiguación rigen la compresión y el estiramiento.',
  ],
  dampedSpring: [
    'Anclaje de suspensión amortiguada',
    'Conéctalo a una carga suelta. La longitud de reposo se fija al conectar; la frecuencia y la amortiguación rigen la compresión y el estiramiento.',
  ],
  pressureSwitch: [
    'Interruptor de presión · 2 kg',
    'Placa de presión sólida. HIGH mientras los cuerpos que la tocan sumen al menos 2 kg.',
  ],
} satisfies PartTexts;
