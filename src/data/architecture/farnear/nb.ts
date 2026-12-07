import type { Arch } from '../types';
import design from './fragments/nb-design';
import features from './fragments/nb-features';

const arch: Arch = {
  summary:
    'Farnear er én React-nettapp, pakket inn i Kotlin for Android og i Capacitor for iPhone. En Rust-Worker hos Cloudflare sender de forseglede romsmeldingene videre, og selve samtalen går rett mellom enhetene.',
  parts: [
    { name: 'React og Vite', role: 'skjermene, romsiden og forsiden, ferdig gjengitt på 9 språk.' },
    { name: 'WebRTC', role: 'lyd, video og datakanalene til tavlen, rett mellom opptil 4 enheter.' },
    {
      name: 'Rust-Worker og Durable Object',
      role: 'ett objekt per rom sender de forseglede meldingene videre og deler ut reléinnstillinger.',
    },
    { name: 'TURN-reléer', role: 'bærer de krypterte mediene når en direkte vei mellom 2 nett feiler.' },
    {
      name: 'Tavlemoduler',
      role: 'ren TypeScript holder strekene, de slettede strekene og filoverføringen utenfor React.',
    },
    { name: 'Whisper og MediaPipe', role: 'tale til tekst og videobakgrunnen, begge på enheten.' },
    { name: 'Kotlin-skall', role: 'Android-appen rundt det levende nettstedet, med AdMob, Play Billing og ringingen.' },
    { name: 'Capacitor og Swift', role: 'iPhone-appen rundt det samme nettstedet, med StoreKit og delingsarket.' },
  ],
  flow: [
    'En romlenke bærer nøkkelen sin, og siden åpner med den.',
    'Siden går inn i rommet på Workeren over en WebSocket.',
    'Enhetene bytter forseglede tilbud og nettveier gjennom Workeren.',
    'WebRTC kobler enhetene direkte eller gjennom et relé.',
    'Video, lyd, tavlestreker og filer går mellom enhetene.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Workeren, Durable Object og et TURN-relé kjører i gratisnivået.' },
    { to: 'consdr', text: 'Android-skallet flytter AdMob- og Play Billing-koden fra Consdr over til Kotlin.' },
    { to: 'Google Play', text: 'Play Billing selger Fjern annonser og Farnear Pro, og AdMob viser Android-annonsene.' },
    {
      to: 'app-updater',
      text: 'WBS Updater sammenligner den installerte versjonen med den nyeste utgivelsen på GitHub.',
    },
    { to: 'Hugging Face', text: 'Skriveren laster ned Whisper-vektene derfra én gang.' },
  ],
  design,
  features,
};

export default arch;
