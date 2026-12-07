import type { Arch } from '../../types';

const features: Arch['features'] = {
  Ask: 'Das Formular sucht jeden Ort über den Worker. Ein Link aus Tick-a-Lot füllt das Formular aus seiner Adresse.',
  Flights:
    'Der Worker fragt Travelpayouts für jeden Monat des Fensters und hält die Preise 6 Stunden. trip-core rechnet sie für die Gruppe um und fügt die Links hinzu.',
  Places:
    'Der Worker verbindet die Wikidata-Sehenswürdigkeiten nahe der Stadt mit den Einträgen aus Wikivoyage. Wikidata-Klassen taggen jeden Ort, und die Chips filtern nach diesen Tags.',
  'To Tickalot':
    'Die App packt die Orte, den Start und die Nächte direkt in den Tick-a-Lot-Link. Kein Server speichert die Reise.',
  Settings: 'i18next hält die 9 Kataloge. Die Wahl bleibt auf dem Handy, in SQLite über Expo.',
  Ads: 'AdMob zeigt das Banner und die Vollbildwerbung auf Android. Eine Prüfung entscheidet jede Anzeige aus der Einwilligung und den 2 Käufen.',
  'Tripforge Pro':
    'Google Play Billing verkauft das Produkt, und die App speichert das Kennzeichen auf dem Handy. Ein Modul entscheidet jede Sperre, und die Grenzen stehen in einer Datei.',
  'Website pages for search':
    'Expo schreibt beim Build eine HTML-Seite pro Route und Sprache. Ein Skript setzt dann die Seitensprache, schreibt die 404-Seite und baut die Sitemap.',
  'Dark mode':
    'Jede Farbe ist ein Token mit hellem und dunklem Wert. Das Telefon wählt den Satz nach dem Systemdesign, die Website nutzt CSS-Variablen mit prefers-color-scheme.',
  'Search and saved-trip recovery':
    'Offene Suchen reservieren Kontingent bis zu einem gültigen Flugresultat. Wiederholen nutzt die Reservierung, Verlassen gibt sie frei. Reisen werden erst nach Bestätigung und erfolgreicher Speicherung entfernt.',
};

export default features;
