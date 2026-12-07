import type { Arch } from '../types';
import design from './fragments/en-design';
import advanced from './fragments/en-features-advanced';
import core from './fragments/en-features-core';

const arch: Arch = {
  summary:
    'An Expo app for Android, the iPhone and the browser reads photos from a home NAS over WebDAV and keeps its own SQLite index. Optional containers on the NAS index the photos, group faces and serve album links.',
  parts: [
    { name: 'Expo and React Native', role: 'one code base for the Android app, the iPhone app and the browser build.' },
    { name: 'expo-sqlite', role: 'the index on the phone, with the date, place and device of each file.' },
    { name: 'WebDAV', role: 'the one link to the NAS for listings, header reads, uploads and moves.' },
    {
      name: 'folder-rules crate',
      role: 'the Rust rules for year, place and day folders, shared with the desktop sorter.',
    },
    { name: 'places.db', role: 'a GeoNames and OpenStreetMap extract in the app that names places with no network.' },
    { name: 'NAS containers in Node', role: 'the fast indexer, the album pages and the browser app on the NAS.' },
    { name: 'Face engine in Rust', role: 'runs YuNet and SFace through tract on the NAS and groups faces by person.' },
    { name: 'Konva photo editor', role: 'one editor in an Expo DOM component, shared with Shuttrix and the desktop.' },
  ],
  flow: [
    'A background task lists the NAS folders every few hours.',
    'It reads only the header of each new file for the date and GPS.',
    'The offline places database names the place, and SQLite stores the row.',
    'The task plans the reminders for the next 7 days.',
    'The screens query the index and stream the full photos from the NAS.',
  ],
  links: [
    { to: 'media-organizer', text: 'The desktop sorter links the same Rust folder rules and shows the same editor.' },
    { to: 'shuttrix', text: 'The camera shares the photo editor, the place lookup and the spot map.' },
    { to: 'keeppad', text: 'Keeppad adds notes to a person journal on the NAS through an Android provider.' },
    { to: 'memories-demo-webdav', text: 'The Google Play review signs in to this sample NAS.' },
    { to: 'Tailscale', text: 'A second address reaches the NAS away from home. Funnel serves the album links.' },
  ],
  design,
  features: { ...core, ...advanced },
};

export default arch;
