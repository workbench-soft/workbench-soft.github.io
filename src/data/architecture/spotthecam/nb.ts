import type { Arch } from '../types';
import design from './fragments/nb-design';
import features from './fragments/nb-features';

const arch: Arch = {
  summary:
    'En statisk Next.js-side på Cloudflare viser kamerakartet, og Capacitor pakker de samme filene inn i appene for Android og iPhone. Nativ kode i Kotlin og Swift styrer kjørefunksjonene, og en liten Worker lagrer delte turer.',
  parts: [
    {
      name: 'Bygg av kameradata',
      role: 'et TypeScript-skript i CI som hver natt slår sammen listene fra delstatene og New Zealand til én JSON-fil.',
    },
    { name: 'OpenStreetMap', role: 'punktet for hvert kamera, fartsgrensene og de tidsstyrte grensene i skolesoner.' },
    { name: 'Next.js', role: 'en statisk eksport med kartet, sidene og en side per kamera.' },
    {
      name: 'Leaflet og MapLibre',
      role: 'Leaflet tegner kameraer og turer, og MapLibre maler OpenFreeMap-flisene under dem.',
    },
    { name: 'Cloudflare Worker og KV', role: 'leverer siden og lagrer turene folk deler.' },
    {
      name: 'Capacitor og Kotlin',
      role: 'Android-skallet, med native tjenester for fart, varsler, turer, ruter og Hey Spot.',
    },
    { name: 'Photon, Valhalla og TomTom', role: 'stedsøk, ruter med svinger og dagens trafikk.' },
    { name: 'Swift og StoreKit 2', role: 'iPhone-versjonen av kjøre- og rutekoden, og kjøpene i App Store.' },
  ],
  flow: [
    'Hver natt henter en CI-jobb kameralistene fra delstatene og New Zealand.',
    'OpenStreetMap legger til punktet og fartsgrensen for hvert kamera.',
    'Next.js bygger siden, og Cloudflare leverer den med kamerafilen.',
    'Nettleseren velger grensen for minuttet nå og tegner kartet.',
    'På telefonen leser en nativ tjeneste samme fil og varsler om kameraer foran.',
    'Turene blir på telefonen til personen deler en.',
  ],
  links: [
    {
      to: 'keeppad',
      text: 'Hey Spot bruker samme vekkeordmodell som keepPad. Én app holder mikrofonen for begge frasene.',
    },
    { to: 'lumiere-player', text: 'Hey Lumi deler mikrofonen med Hey Spot gjennom det samme vekkeordbiblioteket.' },
    {
      to: 'Google Maps',
      text: 'Start åpner Google Maps med stoppene i beste rekkefølge, og appen fortsetter å varsle.',
    },
    { to: 'Google Play', text: 'Play Billing selger Fjern reklame og SpotTheCam Pro. AdMob viser banneret i appen.' },
    { to: 'GitHub Releases', text: 'Hver utgivelse legger APK-en der, og GitHub-bygget oppdaterer seg selv derfra.' },
  ],
  design,
  features,
};

export default arch;
