import type { Arch } from '../types';
import design from './fragments/nb-design';
import features from './fragments/nb-features';

const arch: Arch = {
  summary:
    'Én Kotlin-app for Android-telefoner og Google TV spiller filer fra telefonen, en USB-pinne eller en SMB-deling med libVLC. Bibliotekene og stedene blir liggende på enheten i SQLite, og APK-en fra GitHub legger til musikk fra nettet.',
  parts: [
    {
      name: 'Kotlin og Android Views',
      role: 'skjermene for fjernkontrollen og for berøring, i én app for telefon og TV.',
    },
    { name: 'libVLC', role: 'spiller video og musikk, leser taggene og blar i SMB-delingene.' },
    { name: 'SQLite', role: 'posisjonene, bibliotekene for musikk, bøker og video og stedet i hver bok.' },
    { name: 'Media3', role: 'musikkøkten med varselet, låseskjermen og Bluetooth-knappene.' },
    { name: 'WorkManager', role: 'skanner mappene for musikk, bøker og video i bakgrunnen.' },
    { name: 'sherpa-onnx', role: 'nøkkelordgjenkjenneren som hører Hey Lumi på telefonen.' },
    {
      name: 'Chaquopy og yt-dlp',
      role: 'nettmodulen med navn fra MusicBrainz og lyd fra YouTube, bare i APK-en fra GitHub.',
    },
    { name: 'Google Play Billing og AdMob', role: 'kjøpene Pro og Fjern reklame, og banneret på telefonen.' },
  ],
  flow: [
    'Personen legger til en telefonmappe, en USB-pinne eller en SMB-deling.',
    'En skanning i bakgrunnen skriver navn og tagger til SQLite på enheten.',
    'Hjemskjermen viser filene, sangene, bøkene og videoene.',
    'Et trykk, en knapp på fjernkontrollen eller en talekommando velger hva som spilles.',
    'libVLC spiller det, og appen lagrer stedet underveis.',
  ],
  links: [
    { to: 'guitar-upscale', text: 'Finn tabs åpner Guitar Upscale på sangen som spilles, gjennom en Android-lenke.' },
    { to: 'spotthecam', text: 'Hey Lumi deler mikrofonen med Hey Spot, så begge frasene virker samtidig.' },
    { to: 'keeppad', text: 'Hey Lumi bruker samme nøkkelordmodell som Hey Keep og deler mikrofonen med den.' },
    { to: 'GitHub', text: 'APK-en og oppdateringene kommer fra utgivelsene på GitHub.' },
    { to: 'Google Play', text: 'Play-versjonen, oppdateringene og kjøpene Pro og Fjern reklame.' },
  ],
  design,
  features,
};

export default arch;
