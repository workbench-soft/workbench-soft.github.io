import type en from './en.ts';

export default {
  laser: 'Láser',
  flashlight: 'Linterna',
  sunWindow: 'Ventana al sol',
  mirror: 'Espejo',
  prism: 'Prisma',
  lightSensor: 'Sensor de luz',
  solarPanel: 'Panel solar',
  magnifier: 'Lupa',
  detail: {
    laser: 'Emite un rayo recto mientras tiene corriente.',
    flashlight:
      'Alumbra con un cono de tres rayos. Un objeto en movimiento que golpea su botón la enciende para siempre.',
    sunWindow: 'La luz del sol cae de la ventana en tres rayos paralelos.',
    mirror: 'Refleja un rayo por cualquiera de sus caras.',
    prism: 'Divide cada rayo en dos que se separan {split} rad de su camino.',
    lightSensor: 'Envía una señal mientras un rayo lo toca.',
    solarPanel: 'Da corriente a los aparatos conectados mientras un rayo lo toca.',
    magnifier: 'Concentra los rayos en un foco a {focal} px. Una pieza inflamable en el foco arde tras {seconds} s.',
  },
  mirrorTrick: {
    title: 'Truco de espejo',
    description: 'Enciende el sensor detrás del muro. El enchufe ya está encendido.',
    hint: 'Coloca el láser, conéctalo al enchufe y gira el espejo hacia el sensor.',
  },
  burningGlass: {
    title: 'Lupa ardiente',
    description: 'Enciende la mecha con la luz del sol.',
    hint: 'Sostén la lupa sobre la mecha para que el foco caiga en el cordón.',
  },
  torchButton: {
    title: 'Botón de linterna',
    description: 'La bola encenderá la linterna. Aprovecha su luz.',
    hint: 'Pon el sensor de luz donde caen los rayos de la linterna.',
  },
  solarRelay: {
    title: 'Relevo solar',
    description: 'Sopla la bola de corcho fuera del estante. La bola que cae enciende el enchufe del láser.',
    hint: 'Pon el panel solar en un rayo del prisma y conéctalo al motor.',
  },
} satisfies typeof en;
