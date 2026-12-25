import type en from './en.ts';

export default {
  wallSocket: 'Enchufe de pared',
  powerStrip: 'Regleta',
  deskLamp: 'Lámpara de escritorio',
  toaster: 'Tostadora',
  toastSlice: 'Rebanada de pan tostado',
  vacuumCleaner: 'Aspiradora',
  kitchenMixer: 'Batidora de cocina',
  electricMotor: 'Motor eléctrico',
  detail: {
    wallSocket:
      'Da corriente mientras su interruptor está encendido. Un objeto en movimiento que lo golpea cambia el interruptor.',
    powerStrip: 'Pasa la corriente de cualquier cable de entrada a todos los aparatos conectados.',
    deskLamp:
      'Ilumina desde su pantalla mientras tiene corriente y su interruptor está encendido. Una cuerda que se tensa de golpe en el cordón cambia el interruptor. Los sensores de luz ven el haz.',
    toaster:
      'Tras 1 segundo con corriente, lanza hacia arriba lo que tiene encima. Si no hay nada, expulsa una vez su propia rebanada.',
    toastSlice: 'Una rebanada ligera. La tostadora también expulsa una suya.',
    vacuumCleaner: 'Con corriente, atrae los objetos ligeros y sueltos hacia su boquilla.',
    kitchenMixer: 'Con corriente, gira su eje rápido pero con poca fuerza. Únelo a una polea con una correa.',
    electricMotor: 'Con corriente, gira su correa despacio y con mucha fuerza.',
  },
  toast: {
    title: 'Salta la tostada',
    description: 'Lleva el ladrillo a la repisa alta. La bola de acero golpeará el enchufe al caer.',
    hint: 'Pon la tostadora bajo el ladrillo y conecta el enchufe a ella.',
  },
  slices: {
    title: 'Tostadas para dos',
    description: 'Mete las dos rebanadas en la cesta.',
    hint: 'Una tostadora vacía expulsa su propia rebanada. Inclínala hacia la cesta y conecta el enchufe a las dos tostadoras.',
  },
  sweep: {
    title: 'Limpieza total',
    description:
      'Un solo enchufe debe alimentar la aspiradora y el ventilador de la batidora. Lleva la bola de corcho a la aspiradora.',
    hint: 'Pon la regleta, conecta el enchufe a ella y luego ella a la aspiradora y la batidora.',
  },
  plant: {
    title: 'Central de la ardilla',
    description: 'Tina mueve el generador. Con su corriente, sopla la bola de corcho de la repisa a la esquina.',
    hint: 'Pon el motor eléctrico, únelo al ventilador con una correa y a la regleta con un cable.',
  },
  cord: {
    title: 'Tira del cordón',
    description: 'La lámpara de escritorio está apagada. Enciéndela para que su luz llegue al sensor de luz.',
    hint: 'Conecta el enchufe a la lámpara y cuelga la bola de acero de la lámpara con una cuerda. Al caer, tira del cordón.',
  },
} satisfies typeof en;
