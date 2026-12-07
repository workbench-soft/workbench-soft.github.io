import type { Arch } from '../types';
import design from './fragments/de-design';
import features from './fragments/de-features';

const arch: Arch = {
  summary:
    'Eine Expo-App für Android und das Web fragt einen Rust Worker auf Cloudflare. Der Worker macht jeden Aufruf nach außen und hält die Schlüssel, und ein Rust Crate enthält die Reiselogik.',
  parts: [
    {
      name: 'Expo and React Native',
      role: 'eine Codebasis für die Android-App und die Website, über react-native-web.',
    },
    {
      name: 'Rust Worker',
      role: 'die Routen für Orte, Flüge, Sehenswürdigkeiten und Geheimtipps, jede hinter dem Workers Cache.',
    },
    {
      name: 'trip-core',
      role: 'das Rust Crate mit den Datumsfenstern, den Preisen für die Gruppe, dem Preiskalender und den Tags der Orte.',
    },
    { name: 'Travelpayouts', role: 'die Flugpreise und die Partnerlinks zu Aviasales.' },
    {
      name: 'Wikivoyage and Wikidata',
      role: 'die Sehenswürdigkeiten, die Geheimtipps und die Klassen, die sie taggen.',
    },
    { name: 'Google Play', role: 'AdMob-Werbung und die Käufe Werbung entfernen und Pro.' },
  ],
  flow: [
    'Die Person tippt die Orte, ein ungefähres Datum, die Nächte und die Gruppe.',
    'Die App fragt den Worker nach den Orten, dann nach den Flügen.',
    'Der Worker liefert Antworten aus dem Cache und holt den Rest bei Travelpayouts, Wikivoyage und Wikidata.',
    'trip-core berechnet die Reise für die Gruppe und baut den Preiskalender.',
    'Die App zeigt die Angebote, den Kalender und die Links. Gespeicherte Reisen bleiben auf dem Handy.',
  ],
  links: [
    {
      to: 'tickalot',
      text: 'Ein Link trägt die Reise in beide Richtungen, ohne gemeinsames Konto. Tick-a-Lot holt seine Sehenswürdigkeiten vom selben Worker.',
    },
  ],
  design,
  features,
};

export default arch;
