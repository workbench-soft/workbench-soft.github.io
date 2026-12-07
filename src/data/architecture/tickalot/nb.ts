import type { Arch } from '../types';
import design from './fragments/nb-design';
import features from './fragments/nb-features';

const arch: Arch = {
  summary:
    'Én Expo-app kjører på Android og på nettet og holder hver liste i SQLite på enheten. En delt liste går også til Firestore, og appen har ingen egen server.',
  parts: [
    {
      name: 'Expo and React Native',
      role: 'én kodebase for Android-appen og nettstedet, som Firebase Hosting leverer.',
    },
    { name: 'SQLite', role: 'hver liste og vare på enheten gjennom expo-sqlite, på wasm i nettleseren.' },
    { name: 'Firestore', role: 'de delte listene, hyllene og rutene gjennom butikkene, bak en anonym innlogging.' },
    {
      name: 'Setningsparser og emojiordbok',
      role: 'regler på telefonen som deler en setning i varer og velger emoji og avdeling.',
    },
    { name: 'OpenStreetMap', role: 'butikksøket, og butikken telefonen står i.' },
    { name: 'Wikipedia and Wikidata', role: 'byen og severdighetene, lest gjennom Tripforge-Workeren når den svarer.' },
    { name: 'Coles and Woolworths', role: 'enhetsprisene, lest fra søket bak nettstedet til hver butikk.' },
    { name: 'Google Play', role: 'AdMob-reklame og kjøpene Fjern reklame og Pro gjennom expo-iap.' },
  ],
  flow: [
    'Personen skriver eller dikterer varene, og parseren deler dem.',
    'Telefonen lagrer hver vare i SQLite med en gang.',
    'Del sender listen til Firestore og åpner en lenke.',
    'Den andre telefonen åpner lenken og følger listen i Firestore.',
    'En hake på én telefon vises på den andre i løpet av 1 til 2 sekunder.',
  ],
  links: [
    {
      to: 'tripforge',
      text: 'En reiselenke fra Tripforge lager en liste med severdigheter og en pakkeliste. Severdighetslisten lenker tilbake for å planlegge flyene.',
    },
    { to: 'guitar-upscale', text: 'En sang i Sanger å lære åpnes i Guitar Upscale for å spille med.' },
    { to: 'Firebase', text: 'Firestore synkroniserer de delte listene, og Hosting leverer nettstedet.' },
    { to: 'OpenStreetMap', text: 'Nominatim finner en butikk etter navn, og Overpass finner butikken i nærheten.' },
    { to: 'Google Play', text: 'AdMob viser reklamen, og Play Billing selger Fjern reklame og Pro.' },
  ],
  design,
  features,
};

export default arch;
