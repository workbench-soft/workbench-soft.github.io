import type { Arch } from '../types';
import design from './fragments/de-design';
import features from './fragments/de-features';

const arch: Arch = {
  summary:
    'Eine Expo-App läuft auf Android und im Web und hält jede Liste in SQLite auf dem Gerät. Eine geteilte Liste geht zusätzlich an Firestore, und die App hat keinen eigenen Server.',
  parts: [
    {
      name: 'Expo and React Native',
      role: 'eine Codebasis für die Android-App und die Website, die Firebase Hosting ausliefert.',
    },
    { name: 'SQLite', role: 'jede Liste und jeder Eintrag auf dem Gerät über expo-sqlite, im Browser auf wasm.' },
    {
      name: 'Firestore',
      role: 'die geteilten Listen, die Gänge und die Wege durch den Laden, hinter einer anonymen Anmeldung.',
    },
    {
      name: 'Satz-Parser und Emoji-Wörterbuch',
      role: 'Regeln auf dem Handy, die einen Satz in Einträge teilen und Emoji und Bereich wählen.',
    },
    { name: 'OpenStreetMap', role: 'die Ladensuche und der Laden, in dem das Handy gerade steht.' },
    {
      name: 'Wikipedia and Wikidata',
      role: 'die Stadt und ihre Sehenswürdigkeiten, über den Tripforge Worker, wenn er antwortet.',
    },
    { name: 'Coles and Woolworths', role: 'die Grundpreise, gelesen aus der Suche auf der Website jedes Ladens.' },
    { name: 'Google Play', role: 'AdMob-Werbung und die Käufe Werbung entfernen und Pro über expo-iap.' },
  ],
  flow: [
    'Die Person tippt oder diktiert die Einträge, und der Parser teilt sie.',
    'Das Handy speichert jeden Eintrag sofort in SQLite.',
    'Teilen schickt die Liste an Firestore und öffnet einen Link.',
    'Das zweite Handy öffnet den Link und folgt der Liste in Firestore.',
    'Ein Haken auf einem Handy erscheint in 1 bis 2 Sekunden auf dem anderen.',
  ],
  links: [
    {
      to: 'tripforge',
      text: 'Ein Reiselink aus Tripforge legt eine Liste mit Sehenswürdigkeiten und eine Packliste an. Die Sehenswürdigkeiten verlinken zurück, um Flüge zu planen.',
    },
    { to: 'guitar-upscale', text: 'Ein Song aus Songs zum Lernen öffnet sich in Guitar Upscale zum Mitspielen.' },
    { to: 'Firebase', text: 'Firestore synchronisiert die geteilten Listen, und Hosting liefert die Website aus.' },
    {
      to: 'OpenStreetMap',
      text: 'Nominatim findet einen Laden nach Namen, und Overpass findet den Laden in der Nähe.',
    },
    { to: 'Google Play', text: 'AdMob zeigt die Werbung, und Play Billing verkauft Werbung entfernen und Pro.' },
  ],
  design,
  features,
};

export default arch;
