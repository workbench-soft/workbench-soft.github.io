import type { Arch } from '../types';
import design from './fragments/nb-design';
import advanced from './fragments/nb-features-advanced';
import core from './fragments/nb-features-core';

const arch: Arch = {
  summary:
    'En Expo-app for Android, iPhone og nettleseren leser bilder fra en NAS hjemme over WebDAV og har sin egen SQLite-indeks. Valgfrie containere på NAS-en indekserer bildene, grupperer ansikter og leverer albumlenker.',
  parts: [
    { name: 'Expo og React Native', role: 'én kodebase for Android-appen, iPhone-appen og nettleserversjonen.' },
    { name: 'expo-sqlite', role: 'indeksen på telefonen, med dato, sted og enhet for hver fil.' },
    { name: 'WebDAV', role: 'den eneste forbindelsen til NAS-en for lister, filhoder, opplastinger og flyttinger.' },
    { name: 'Crate folder-rules', role: 'Rust-reglene for mapper etter år, sted og dag, delt med sortereren for PC.' },
    { name: 'places.db', role: 'et utdrag fra GeoNames og OpenStreetMap i appen som gir steder navn uten nett.' },
    { name: 'NAS-containere i Node', role: 'den raske indekseren, albumsidene og nettleserappen på NAS-en.' },
    {
      name: 'Ansiktsmotor i Rust',
      role: 'kjører YuNet og SFace gjennom tract på NAS-en og grupperer ansikter per person.',
    },
    { name: 'Bilderedigerer i Konva', role: 'én redigerer i en Expo DOM-komponent, delt med Shuttrix og PC-appen.' },
  ],
  flow: [
    'En bakgrunnsjobb lister mappene på NAS-en med noen timers mellomrom.',
    'Den leser bare filhodet i hver ny fil for dato og GPS.',
    'Stedsdatabasen uten nett gir stedet navn, og SQLite lagrer raden.',
    'Jobben planlegger påminnelsene for de neste 7 dagene.',
    'Skjermene spør indeksen og strømmer de fulle bildene fra NAS-en.',
  ],
  links: [
    {
      to: 'media-organizer',
      text: 'Sortereren for PC bruker de samme mappereglene i Rust og viser den samme redigereren.',
    },
    { to: 'shuttrix', text: 'Kameraet deler bilderedigereren, stedsoppslaget og kartet over steder.' },
    { to: 'keeppad', text: 'Keeppad legger notater i dagboken til en person på NAS-en gjennom en Android-leverandør.' },
    { to: 'memories-demo-webdav', text: 'Gjennomgangen hos Google Play logger inn på denne eksempel-NAS-en.' },
    { to: 'Tailscale', text: 'En andre adresse når NAS-en borte fra hjemmet. Funnel leverer albumlenkene.' },
  ],
  design,
  features: { ...core, ...advanced },
};

export default arch;
