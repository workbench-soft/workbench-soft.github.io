import type en from './en.ts';

export default {
  mouse: 'Ratón',
  cat: 'Gato',
  pedestrian: 'Peatón',
  foodCan: 'Lata de comida',
  canOpener: 'Abrelatas',
  banana: 'Plátano',
  monkeyBike: 'Mono en bicicleta',
  curtain: 'Cortina',
  lizard: 'Lagartija',
  detail: {
    mouse:
      'Corre hacia el queso más cercano que ve y huye de cualquier gato que ve. Cabe por huecos donde un gato no pasa.',
    cat: 'Persigue a un ratón que ve y salta sobre él. Un objeto rápido o una explosión cerca lo asustan un rato. Sin ratón, va hacia la comida abierta.',
    pedestrian:
      'Camina recto y da la vuelta en una pared. Tras un aterrizaje duro se queda sentado y aturdido un rato.',
    foodCan: 'Comida de gato cerrada. Cuando un abrelatas la abre, un gato se acerca a comer.',
    canOpener: 'Mientras tiene corriente, abre las latas de comida que tiene al lado.',
    banana: 'Un mono pedalea con fuerza mientras ve uno.',
    monkeyBike: 'Pedalea y gira su correa mientras ve un plátano. Si lo pierde de vista, se para.',
    curtain: 'Oculta lo que hay detrás. Un tirón fuerte de su cuerda la abre para siempre.',
    lizard:
      'Se queda quieta y lanza hacia arriba y adelante un objeto suelto que tenga delante, luego descansa un momento.',
  },
  bananaBike: {
    title: 'Bici de plátano',
    description: 'Sopla la bola hasta la esquina.',
    hint: 'El mono solo pedalea mientras ve un plátano.',
  },
  lizardToss: {
    title: 'Lanzamiento de lagartija',
    description: 'Sube la bola a la estantería alta.',
    hint: 'Una lagartija lanza todo lo que tiene delante.',
  },
  curtainCall: {
    title: 'Se abre el telón',
    description: 'Sopla la bola hasta la esquina.',
    hint: 'Un peso en la cuerda de la cortina la abre de un tirón, y el mono ve el plátano.',
  },
  cheeseRun: {
    title: 'Carrera al queso',
    description: 'Lleva al ratón al otro extremo del suelo.',
    hint: 'Un ratón corre hacia el queso que ve.',
  },
  dinnerTime: {
    title: 'Hora de cenar',
    description: 'Lleva al gato hasta la lata de comida.',
    hint: 'Pon el abrelatas junto a la lata y conéctalo al enchufe.',
  },
  wayHome: {
    title: 'Camino a casa',
    description: 'Lleva al peatón de vuelta a la parte izquierda del suelo.',
    hint: 'Un peatón da la vuelta en una pared.',
  },
  mouseHole: {
    title: 'Ratonera',
    description: 'Mantén al ratón por delante del gato hasta el final.',
    hint: 'Una viga baja deja un hueco: el ratón pasa y el gato no.',
  },
} satisfies typeof en;
