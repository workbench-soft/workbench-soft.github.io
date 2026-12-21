import type { Arch } from '../../types';

const advanced: Arch['features'] = {
  'Memories Pro':
    'expo-iap verkauft das Produkt über Google Play und den App Store. Ein Modul prüft den Kauf, bevor eine gesperrte Funktion aufgeht. Ein Zähler auf dem Telefon merkt sich die 5 Gratissuchen des Kalendermonats, und die Personenliste markiert die 3 Personen mit den meisten Fotos als gratis.',
  'Desktop sorter':
    'Eine Tauri-App mit Rust-Backend sortiert einen Ordner auf dem Computer. Sie bindet dasselbe Crate der Ordnerregeln ein wie das Handy.',
  Archive:
    'Die Monatsliste liest die Fotozahlen pro Tag, die Trigger aktuell halten. Ein Tipp fragt die Dateien des Monats nach Aufnahmezeit ab.',
  'Trip list and places map':
    'Die Reiseliste verbindet Auslandsreisen mit Fahrten im Inland aus den Zahlen pro Tag. Leaflet in einem WebView zeichnet die Karte aus Fotozahlen pro kleiner Rasterzelle. Auslandsreisen erscheinen auf eigenen Kacheln pro Land, auch wenn sich die Reisedaten überschneiden.',
  People:
    'Eine Rust-Engine auf dem NAS gruppiert Gesichter mit YuNet und SFace. Das Handy lädt das Ergebnis und schreibt Namen und Zusammenführungen zurück auf das NAS. Das NAS prüft Stichproben aus Videos und veröffentlicht einen eigenen Ähnlichkeitswert für die Gesichtsgruppe. Die App speichert mehrere Korrekturen in einem WebDAV-Schreibvorgang. Passe die Konfidenzgrenze an, halte zum Auswählen eines Bereichs gedrückt und springe mit der Bildlaufleiste durch lange Listen. Gesichtsrahmen lassen etwas Platz um jedes Gesicht. Vorschaubilder zeigen gespeicherte Namen in kleiner Schrift. Eine Einstellung blendet sie in allen Ansichten ein oder aus. Tippe auf einen Rahmen und bestätige das Entfernen einer falschen Zuordnung.',
  'Journal about a person':
    'Jede Person hat eine JSON-Datei auf dem NAS, geschrieben mit If-Match, damit zwei Apps Notizen hinzufügen können. Gewählte Medien landen daneben, die Fotos des Tages kommen aus den Gesichtergruppen, und ein Cloudflare Worker formuliert Notizen aus dem Google Doc um und schickt Änderungen der App zurück.',
  'Search by what a photo shows':
    'Die Gesichter-Engine auf dem NAS lässt jedes Foto durch CLIP laufen und behält die besten von 362 Labels. Das Handy lädt sie und verbindet sie mit Gesichtern und Orten.',
  'Event folders in any file browser':
    'Ein Node-Container auf dem NAS liest jede Nacht die Tags in den Ordnernamen und legt symbolische Links darauf an. Samba folgt den Links, sodass ein SMB-Client normale Ordner sieht.',
  'Indexing progress page':
    'Die Gesichtserkennung und der Indexer schreiben Statusdateien auf das NAS. Ein Node-Server macht daraus eine Live-Seite mit Server-Sent Events.',
  'Albums about a person':
    'Die Albumdatei hält die Person, das Geburtsdatum und die Notizen. Der Albumserver auf dem NAS ordnet die Fotos nach Lebensjahren.',
  'Turn a photo':
    'Die Gesichtserkennung prüft jedes Foto um 90, 180 und 270 Grad gedreht. Das Handy setzt die EXIF-Ausrichtung und tauscht die Datei auf dem NAS nach einer Prüfung.',
  'Edit a photo':
    'Konva betreibt den Editor in einer Expo-DOM-Komponente. Kopie speichern schreibt ein JPEG auf Handy und NAS, und Speichern ersetzt die Datei nach einem Bytevergleich.',
  'Draw a new picture':
    'Derselbe Konva-Editor öffnet sich auf einem leeren Blatt. Speichern legt die Zeichnung nach den Upload-Regeln auf Handy und NAS ab.',
  'Photos on the phone':
    'Ein lokales Expo-Modul in Kotlin liest den Kameraordner über eine einmalige Freigabe. Seine Dateien kommen in denselben Index wie die NAS-Dateien.',
  Settings:
    'Kleine Werte liegen im Schlüsselspeicher von expo-sqlite und laden beim Start. Das NAS-Passwort liegt im sicheren Speicher.',
  'Duplicates on the NAS':
    'Der Index gruppiert NAS-Dateien nach Aufnahmezeit und Größe. Der optionale NAS-Indexer prüft den Inhalt mit SHA-256. Ohne Indexer vergleicht die App die Dateibytes per WebDAV.',
  Updates:
    'Ein geteiltes Update-Paket liest das neueste GitHub-Release und öffnet den Android-Installer. Die Version für Google Play tauscht es gegen leere Platzhalter.',
  'Light, blur and fonts':
    'Konva-Filter wenden die Farbregler an und danach eine Unschärfe um eine Ellipse oder einen Streifen. Jede Beschriftung behält ihre Schriftfamilie.',
  'On the iPhone':
    'Dateien für iOS tauschen die Android-Module gegen Versionen für die Fotomediathek, URLSession und den App Store. Die Ordnerregeln laufen als Rust-XCFramework über Swift.',
  'Keep selected phone copies during cleanup':
    'Die Auswahl geprüfter Pfade ist vom NAS-Vorschaustatus getrennt. Nur bestätigte Pfade gelangen zur abschließenden Prüfung und zu den bestehenden Löschschutzmaßnahmen.',
  'Recover public album media':
    'Der Browser verfolgt die aktive Medienanfrage und stellt beim Schließen den Fokus wieder her. Veraltete Antworten werden ignoriert; Wiederholen und Download sind explizite Aktionen.',
};

export default advanced;
