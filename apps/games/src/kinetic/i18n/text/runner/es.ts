import type en from './en.ts';

export default {
  runnerWheel: 'Rueda de ardilla',
  bumpRunner: 'Motor de ratón por empujón',
  drumTreadmill: 'Tambor de carrera',
  windmill: 'Molino de viento',
  handCrank: 'Manivela',
  beltGenerator: 'Generador de correa',
  beltFan: 'Ventilador de correa',
  detail: {
    runnerWheel: 'La ardilla Tina corre sin parar y gira la correa. La correa patina por encima de 12 N m.',
    bumpRunner: 'Un empujón despierta al ratón. Gira la correa 4 segundos y descansa hasta el siguiente empujón.',
    drumTreadmill:
      'Un juguete o un animal que corre encima gira el tambor por fricción. Su correa gira la siguiente polea.',
    windmill: 'El aire de un ventilador encendido o de un fuelle gira las aspas. La correa pasa el giro.',
    handCrank:
      'Mueve la palanca de la manivela para girar la correa. Muévela de vuelta para parar. La palanca también envía HIGH.',
    beltGenerator: 'Envía HIGH mientras la correa lo gira a más de 1,2 rad/s. La bobina frena un poco el eje.',
    beltFan:
      'Sopla en la dirección de la flecha. Cuanto más rápido lo gira la correa, más fuerte el aire, hasta 3 rad/s.',
  },
  wheel: {
    title: 'Fuerza de ardilla',
    description: 'Sopla la bola de corcho desde su estante hasta la esquina. Tina ya corre en su rueda.',
    hint: 'Pon el ventilador de correa entre la rueda y la bola, con la flecha a la derecha, y únelo a la rueda con una correa.',
  },
  wind: {
    title: 'Relevo de viento',
    description: 'El soplador está demasiado lejos de la bola de corcho. Pasa su viento por una correa.',
    hint: 'Pon el molino en la corriente del soplador y únelo con una correa al ventilador junto a la bola.',
  },
  bump: {
    title: 'Alarma de ratón',
    description: 'La bola que cae debe arrancar la cinta que lleva la bola de corcho a la esquina.',
    hint: 'Pon el motor de ratón bajo la bola que cae, únelo al generador con una correa y el generador a la cinta con un cable.',
  },
  drum: {
    title: 'Juguete en el tambor',
    description: 'El coche de juguete solo corre en el sitio. Convierte su carrera en viento para la bola de corcho.',
    hint: 'Pon el tambor bajo el coche y únelo con una correa al ventilador junto a la bola.',
  },
  crank: {
    title: 'Dale a la manivela',
    description: 'Sopla la bola de corcho hasta la esquina a mano.',
    hint: 'Coloca la manivela, únela al ventilador con una correa y activa su palanca.',
  },
} satisfies typeof en;
