import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  limitSwitch: ['Final de carrera', 'Interruptor sólido. HIGH mientras un cuerpo en movimiento lo presiona.'],
  adjustableTimer: ['Temporizador ajustable', 'Antes de ejecutar, fija en el inspector un retardo de 1 a 600 ticks.'],
  manualSwitch: [
    'Interruptor manual',
    'Fija el estado inicial en modo edición o cámbialo en el inspector durante la ejecución.',
  ],
  relay: ['Relé · 0 s', 'Pasa al instante la entrada conectada. Se apaga cuando la entrada pasa a LOW.'],
  timerFast: [
    'Temporizador · 0.1 s',
    'Necesita HIGH continuo en la entrada durante 0.1 segundos. Se reinicia al instante con LOW.',
  ],
  timerSecond: [
    'Temporizador · 1 s',
    'Necesita HIGH continuo en la entrada durante 1 segundo. Se reinicia al instante con LOW.',
  ],
  timerLong: [
    'Temporizador · 2 s',
    'Necesita HIGH continuo en la entrada durante 2 segundos. Se reinicia al instante con LOW.',
  ],
  setResetLatch: [
    'Biestable SR',
    'Conecta SET y RESET por separado. Empieza en LOW y se mantiene si ambos están en LOW. Si ambos están en HIGH, gana RESET.',
  ],
  tickRegister: [
    'Registro de tick',
    'Da la entrada leída en el tick anterior. Empieza en LOW. La realimentación solo se permite a través de un registro.',
  ],
  clock: ['Reloj · 1 Hz', 'Genera una onda cuadrada: 0.5 s en HIGH y 0.5 s en LOW.'],
  edgeDetector: ['Detector de flanco', 'Un tick en HIGH en cada flanco de subida.'],
  pulseGenerator: [
    'Pulso · 0.1 s',
    'Genera un pulso de seis ticks en cada flanco de subida. Un nuevo flanco alarga el pulso.',
  ],
  toggleLatch: ['Biestable conmutado', 'Empieza en LOW y cambia una vez en cada flanco de subida. Reset lo borra.'],
  counterThree: ['Contador · 3', 'Cuenta flancos de subida y queda en HIGH tras el tercero hasta el reinicio.'],
  debounce: ['Antirrebote · 0.1 s', 'Necesita seis lecturas seguidas de la nueva entrada antes de cambiar la salida.'],
  sensor: ['Sensor óptico', 'Se activa y queda activo cuando un objeto en movimiento cruza su haz.'],
  contactSensor: [
    'Sensor de contacto momentáneo',
    'Envía señal solo mientras al menos un objeto en movimiento ocupa su zona de detección.',
  ],
  timer: ['Relé de retardo · 0.35 s', 'Pasa una señal eléctrica entrante tras 0.35 segundos.'],
  switchedFan: ['Soplador conmutado', 'Solo sopla tras recibir una señal.'],
  switchedMagnet: ['Imán conmutado', 'Atrae hierro y acero solo cuando tiene corriente.'],
} satisfies PartTexts;
