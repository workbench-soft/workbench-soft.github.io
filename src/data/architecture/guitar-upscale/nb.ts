import type { Arch } from '../types';
import design from './fragments/nb-design';
import features from './fragments/nb-features';

const arch: Arch = {
  summary:
    'En Next.js-app kjører i nettleseren og på Cloudflare Workers. Capacitor pakker det samme bygget inn i appene for Android og iPhone, og lydmotoren kjører på enheten.',
  parts: [
    {
      name: 'Next.js og React',
      role: 'den ene siden med hver funksjon, gjengitt én gang av serveren og så kjørt i nettleseren.',
    },
    { name: 'Lydmotor', role: 'spillerne og opptakerne utenfor React, koblet sammen med en hendelsesbuss i RxJS.' },
    { name: 'Web Workers', role: 'taktklokken, søket etter grep og akkordgjenkjenningen utenfor hovedtråden.' },
    { name: 'smplr og Web Audio', role: 'samplede General MIDI-instrumenter med en buss for romklang og delay.' },
    { name: 'Redux Toolkit', role: 'innstillingene og skjermtilstanden, lagret i nettleseren.' },
    { name: 'Konva', role: 'lerretene for gripebrettet, piano roll og tabulaturen.' },
    { name: 'Capacitor', role: 'pakker det statiske bygget inn i appene for Android og iPhone med native tillegg.' },
    {
      name: 'Cloudflare Workers og KV',
      role: 'kjører serverbygget med OpenNext, videresender til sangsidene og lagrer de innebygde sangene.',
    },
  ],
  flow: [
    'Et trykk, en akkord eller en lastet sang legger toner på bussen.',
    'En klokke i en Web Worker holder avspilling, anslag og looper i takt.',
    'Biblioteket smplr spiller hver tone gjennom romklang og delay.',
    'Opptakerne lagrer hver tone etter tick for piano roll og MIDI.',
    'Sanger og tekster fra andre sider kommer via Worker på Cloudflare.',
  ],
  links: [
    { to: 'lumiere-player', text: 'Lumiere Player åpner sangen som spilles i Guitar Upscale via en lenke.' },
    { to: 'keeppad', text: 'Frasen Hey Guitar bruker den samme nøkkelordmodellen fra sherpa-onnx som KeepPad.' },
    { to: 'Songsterr', text: 'Tabulaturer fra Songsterr kommer via proxyen i Worker og blir Guitar Pro-filer.' },
    { to: 'Google Play', text: 'Google Play selger Pro og Remove ads, og AdMob viser annonsene.' },
    { to: 'Cloudflare', text: 'Cloudflare Workers kjører nettstedet, og KV lagrer de innebygde sangene.' },
  ],
  design,
  features,
};

export default arch;
