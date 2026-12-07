import type { Arch } from '../types';
import design from './fragments/en-design';
import features from './fragments/en-features';

const arch: Arch = {
  summary:
    'A Next.js app runs in the browser and on Cloudflare Workers. Capacitor packs the same build into the Android and iPhone apps, and the sound engine runs on the device.',
  parts: [
    {
      name: 'Next.js and React',
      role: 'the one page with each feature, rendered by the server once and then run in the browser.',
    },
    { name: 'Sound engine', role: 'the players and recorders outside React, linked by an RxJS event bus.' },
    { name: 'Web Workers', role: 'the beat clock, the chord shapes and the chord detection off the main thread.' },
    { name: 'smplr and Web Audio', role: 'sampled General MIDI instruments with a reverb and delay bus.' },
    { name: 'Redux Toolkit', role: 'the settings and the screen state, saved in browser storage.' },
    { name: 'Konva', role: 'the canvases for the neck, the piano roll and the tab.' },
    { name: 'Capacitor', role: 'packs the static build into the Android apps and the iPhone app with native plugins.' },
    {
      name: 'Cloudflare Workers and KV',
      role: 'host the server build through OpenNext, proxy the song sites and keep the built-in songs.',
    },
  ],
  flow: [
    'A tap, a chord or a loaded song puts notes on the event bus.',
    'A Web Worker clock keeps playback, strumming and the looper on the beat.',
    'The smplr library plays each note through the reverb and delay.',
    'The recorders file each note by tick for the piano roll and MIDI.',
    'Songs and words from outside sites come through the Cloudflare Worker.',
  ],
  links: [
    { to: 'lumiere-player', text: 'Lumiere Player opens the song it plays in Guitar Upscale through a song link.' },
    { to: 'keeppad', text: 'The Hey Guitar phrase uses the same sherpa-onnx keyword model as KeepPad.' },
    { to: 'Songsterr', text: 'Songsterr tabs come in through the Worker proxy and turn into Guitar Pro files.' },
    { to: 'Google Play', text: 'Google Play sells Pro and Remove ads, and AdMob shows the ads.' },
    { to: 'Cloudflare', text: 'Cloudflare Workers host the site, and KV holds the built-in songs.' },
  ],
  design,
  features,
};

export default arch;
