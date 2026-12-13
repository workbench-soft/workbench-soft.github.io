import type { ReplayPlayerText } from './index.ts';

const es: ReplayPlayerText = {
  launcher: {
    title: 'Repeticiones',
    description: 'Captura una simulación en pausa, recorre su línea de tiempo y guarda o exporta la repetición.',
    capture: 'Capturar repetición',
    library: 'Abrir repeticiones guardadas',
    opening: 'Abriendo el estudio de repeticiones…',
    ready: 'Listo para capturar la simulación actual.',
    reconnect: 'Vuelve a conectarte antes de capturar una repetición.',
    unavailable: 'La captura de repeticiones no está disponible en esta sala.',
    pause: 'Pausa la simulación para capturarla.',
    run: 'Pon en marcha la máquina o avanza un paso antes de capturar una repetición.',
    saving: 'Espera a que se guarde la simulación.',
  },
  playback: {
    preview: 'Vista previa de la repetición, solo lectura',
    canvas: 'Vista previa de la máquina',
    fit: 'Ajustar fotograma actual',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    zoomInLabel: 'Acercar la repetición',
    zoomOutLabel: 'Alejar la repetición',
    help: 'Arrastra para desplazar. Con la vista enfocada: flechas para desplazar, +/− para zoom, F para ajustar. La línea de tiempo admite flechas, Inicio y Fin.',
    physics:
      'La física se reproduce a 60 pasos fijos por segundo. El movimiento se interpola con 15 muestras por segundo; las señales conservan su último estado.',
    position: 'Posición de la repetición',
    play: 'Reproducir vista previa',
    pause: 'Pausar vista previa',
    start: 'Inicio',
    previous: '−4 pasos',
    next: '+4 pasos',
    previousLabel: '−4 pasos, muestra anterior',
    nextLabel: '+4 pasos, muestra siguiente',
    speed: 'Velocidad de reproducción',
    timelineText: '{now} segundos de {end} segundos',
    clockText: '{now} / {end} s · paso {tick}',
  },
};
export default es;
