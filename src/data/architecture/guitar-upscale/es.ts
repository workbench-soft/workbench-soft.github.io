import type { Arch } from '../types';
import design from './fragments/es-design';
import features from './fragments/es-features';

const arch: Arch = {
  summary:
    'Una app Next.js corre en el navegador y en Cloudflare Workers. Capacitor empaqueta la misma build en las apps de Android y iPhone, y el sonido se genera en el dispositivo.',
  parts: [
    {
      name: 'Next.js y React',
      role: 'la página única con cada función, renderizada una vez por el servidor y luego ejecutada en el navegador.',
    },
    {
      name: 'Motor de sonido',
      role: 'los reproductores y grabadores fuera de React, unidos por un bus de eventos con RxJS.',
    },
    {
      name: 'Web Workers',
      role: 'el reloj del compás, la búsqueda de posiciones y la detección de acordes fuera del hilo principal.',
    },
    { name: 'smplr y Web Audio', role: 'instrumentos General MIDI muestreados con un bus de reverb y delay.' },
    { name: 'Redux Toolkit', role: 'los ajustes y el estado de la pantalla, guardados en el navegador.' },
    { name: 'Konva', role: 'los lienzos del mástil, del piano roll y de la tablatura.' },
    { name: 'Capacitor', role: 'empaqueta la build estática en las apps de Android y de iPhone con plugins nativos.' },
    {
      name: 'Cloudflare Workers y KV',
      role: 'alojan la build de servidor con OpenNext, hacen de proxy a los sitios de canciones y guardan las canciones incluidas.',
    },
  ],
  flow: [
    'Un toque, un acorde o una canción cargada pone notas en el bus.',
    'Un reloj en Web Worker sincroniza reproducción, rasgueo y looper.',
    'La biblioteca smplr toca cada nota a través de la reverb y el delay.',
    'Los grabadores guardan cada nota por tick para el piano roll y el MIDI.',
    'Las canciones y letras de sitios externos llegan por el Worker de Cloudflare.',
  ],
  links: [
    { to: 'lumiere-player', text: 'Lumiere Player abre en Guitar Upscale la canción que suena mediante un enlace.' },
    { to: 'keeppad', text: 'La frase Hey Guitar usa el mismo modelo de palabras clave de sherpa-onnx que KeepPad.' },
    {
      to: 'Songsterr',
      text: 'Las tablaturas de Songsterr llegan por el proxy del Worker y se vuelven archivos Guitar Pro.',
    },
    { to: 'Google Play', text: 'Google Play vende Pro y Remove ads, y AdMob muestra los anuncios.' },
    { to: 'Cloudflare', text: 'Cloudflare Workers aloja el sitio, y KV guarda las canciones incluidas.' },
  ],
  design,
  features,
};

export default arch;
