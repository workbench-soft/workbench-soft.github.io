import type { Arch } from '../types';
import design from './fragments/en-design';
import features from './fragments/en-features';

const arch: Arch = {
  summary:
    'One Expo app runs on Android and the web and keeps each list in SQLite on the device. A shared list also goes to Firestore, and the app has no server of its own.',
  parts: [
    {
      name: 'Expo and React Native',
      role: 'one code base for the Android app and the website, which Firebase Hosting serves.',
    },
    { name: 'SQLite', role: 'each list and item on the device through expo-sqlite, on wasm in the browser.' },
    { name: 'Firestore', role: 'the shared lists, the shop aisles and the shop walks, behind an anonymous sign in.' },
    {
      name: 'Phrase parser and emoji dictionary',
      role: 'rules on the phone that split a phrase into items and pick each emoji and section.',
    },
    { name: 'OpenStreetMap', role: 'the shop search, and the shop the phone stands in.' },
    {
      name: 'Wikipedia and Wikidata',
      role: 'the town and its sights, read through the Tripforge Worker when it answers.',
    },
    { name: 'Coles and Woolworths', role: "the unit prices, read from the search behind each shop's site." },
    { name: 'Google Play', role: 'AdMob ads, and the Remove ads and Pro purchases through expo-iap.' },
  ],
  flow: [
    'The person types or says the items, and the parser splits them.',
    'The phone saves each item in SQLite at once.',
    'Share sends the list to Firestore and opens a link.',
    'The other phone opens the link and follows the list in Firestore.',
    'A tick on one phone shows on the other within a second or two.',
  ],
  links: [
    {
      to: 'tripforge',
      text: 'A trip link from Tripforge makes a sights list and a packing list. A sights list links back to plan the flights.',
    },
    { to: 'guitar-upscale', text: 'A song in Songs to learn opens in Guitar Upscale to play along.' },
    { to: 'Firebase', text: 'Firestore syncs the shared lists, and Hosting serves the website.' },
    { to: 'OpenStreetMap', text: 'Nominatim finds a shop by name, and Overpass finds the shop nearby.' },
    { to: 'Google Play', text: 'AdMob shows the ads, and Play Billing sells Remove ads and Pro.' },
  ],
  design,
  features,
};

export default arch;
