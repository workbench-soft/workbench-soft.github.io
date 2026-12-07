import type { Arch } from '../types';
import design from './fragments/en-design';
import features from './fragments/en-features';

const arch: Arch = {
  summary:
    'A static Next.js site on Cloudflare shows the camera map, and Capacitor wraps the same files as the Android and iPhone apps. Native Kotlin and Swift code runs the drive features, and one small Worker stores shared trips.',
  parts: [
    {
      name: 'Camera data build',
      role: 'a TypeScript script in CI that merges the state and NZ camera lists into one JSON file each night.',
    },
    { name: 'OpenStreetMap', role: 'the point of each camera, the road limits and the timed school zone limits.' },
    { name: 'Next.js', role: 'a static export with the map, the site pages and a page per camera site.' },
    {
      name: 'Leaflet and MapLibre',
      role: 'Leaflet draws the cameras and trips, and MapLibre paints the OpenFreeMap tiles below them.',
    },
    { name: 'Cloudflare Worker and KV', role: 'serves the site and stores the trips people share.' },
    {
      name: 'Capacitor and Kotlin',
      role: 'the Android shell, with native services for speed, warnings, trips, routes and Hey Spot.',
    },
    { name: 'Photon, Valhalla and TomTom', role: 'place search, routes with turns and the traffic of the day.' },
    { name: 'Swift and StoreKit 2', role: 'the iPhone port of the drive and route code, and the App Store purchases.' },
  ],
  flow: [
    'Each night a CI job fetches the state and NZ camera lists.',
    'OpenStreetMap adds the point and the road limit of each camera.',
    'Next.js builds the site, and Cloudflare serves it with the camera file.',
    'The browser picks the limit for the current minute and draws the map.',
    'On the phone a native service reads the same file and warns of cameras ahead.',
    'Trips stay on the phone until the person shares one.',
  ],
  links: [
    {
      to: 'keeppad',
      text: 'Hey Spot runs the same wake word model as keepPad. One app holds the microphone for both phrases.',
    },
    { to: 'lumiere-player', text: 'Hey Lumi shares the microphone with Hey Spot through the same wake library.' },
    { to: 'Google Maps', text: 'Start opens Google Maps with the stops in the best order, and the app keeps warning.' },
    { to: 'Google Play', text: 'Play Billing sells Remove ads and SpotTheCam Pro. AdMob shows the banner in the app.' },
    { to: 'GitHub Releases', text: 'Each release puts the APK there, and the GitHub build updates itself from it.' },
  ],
  design,
  features,
};

export default arch;
