import type { Arch } from '../../types';

const features: Arch['features'] = {
  Fretboard:
    'Konva zeichnet das Griffbrett auf eine Canvas aus Skala und Stimmung der Einstellungen. Ein Tippen schickt die Note auf den Event-Bus, und smplr spielt sie.',
  'Scale, tuning and capo':
    'Skalen und Stimmungen liegen als feste Daten in der App. Eine Wahl geht in den Redux Store, und Griffbrett und Griffe bauen sich neu auf.',
  Tuner:
    'Die Bibliothek pitchy liest die Tonhöhe vom Mikrofon direkt im Browser. Die App errät die Stimmung aus den leeren Saiten, und Konva zeichnet die Skala.',
  Chords:
    'Ein Pool von bis zu 4 Web Workers sucht die Griffe für Griffbrett und Kapodaster. Das Panel füllt sich Akkordtyp für Akkordtyp.',
  Strumming:
    'Jede gehaltene Akkordtaste spielt das gewählte Muster im Takt des Workers. Eigene Muster bleiben im Browser gespeichert.',
  'Song list':
    'Eingebaute Songs sind Guitar-Pro-Dateien in Cloudflare KV und werden beim Build zu JSON. Ihre Songs bleiben im Browser, und die Liste nennt die Skala jedes Songs.',
  'Voice search':
    'Im Browser hört die Speech API die Wörter, und die Android-App nutzt den Sprachdienst des Telefons. Danach spielt die App den Song aus der Liste oder sucht ihn auf den Songseiten.',
  'Hey Guitar':
    'Unter Android hört ein Schlüsselwortmodell von sherpa-onnx aus KeepPad die Phrase offline. Im Browser hört der Sprachdienst des Browsers zu, solange die Seite offen ist. Nach dem Aktivierungswort verarbeitet die Spracherkennung die Eingabe direkt und startet die Suche bei „stop“.',
  'MIDI recording':
    'Ein Rekorder hört den Event-Bus ab und legt jede Note nach Tick ab. Noten der App tragen eine Marke, also überspringt die Aufnahme sie. Die separate Gitarrentaste startet direkt die vorhandene Akkordaufnahme über das Mikrofon.',
  Looper:
    'Jeder der bis zu 8 Kanäle nimmt im Takt des Workers vom Event-Bus auf. Loops runden auf ganze Takte und spielen im Takt.',
  Quantize:
    'Eine Länge in den Einstellungen setzt das Raster der Piano Roll. Die Rekorder setzen jede Note schon beim Eingang auf dieses Raster.',
  'Piano roll':
    'Die Piano Roll bearbeitet die gemeinsame Notenspur direkt und mit Rückgängig pro Spur. Konva zeichnet die Noten, und ein Worker errät die Songteile ohne Marken in der Datei.',
  'Tab view':
    'Ein Layoutmodul macht aus den Noten einer Spur Bünde auf Saiten. Konva zeichnet die Takte und folgt dem gemeinsamen Abspielkopf.',
  'Chord sheet':
    'Der Worker holt die Texte von Seiten für Akkorde und Liedtexte, denn diese sperren Aufrufe aus dem Browser. Die App setzt ihre Akkorde in die Tonart des Songs und legt jede Zeile zeitlich an. Bei bekannten Studioaufnahmen prüft der Server Interpret, Titel, Album, Dauer und Zeitmarken vor der üblichen Suche. Der Client aktualisiert ältere automatisch geladene Texte und bewahrt eigene Änderungen. Bei Fingerstyle-Tabulaturen kann die obere Gitarrenmelodie zeigen, auf welcher gesungenen Silbe der Akkord wechselt.',
  'Song upload':
    'Leser machen aus Guitar Pro und MIDI-Dateien Noten im Browser. Eine Audiodatei sucht ihren Song auf den Songseiten, oder ONNX-Modelle hören die Akkorde auf dem Gerät.',
  'Find a song online':
    'Der Worker auf Cloudflare leitet jede Suche an die 4 Songseiten weiter, die Aufrufe aus dem Browser sperren. Die App macht aus einem Song von Songsterr eine Guitar-Pro-Datei.',
  'Chord and scale detection':
    'Ein Akkorddetektor im Web Worker gleicht die getippten Noten mit den Griffen ab. Der Skalendetektor läuft im Hauptthread und schlägt Skalen vor.',
  'Instruments and sound':
    'Die Bibliothek smplr spielt General-MIDI-Soundfonts aus freien Sample-Sets und lädt sie beim ersten Tippen. Melodie und Akkorde bekommen je ein eigenes Instrument.',
  Effects:
    'Jedes Instrument speist einen Web-Audio-Bus mit Faltungshall und Feedback-Delay. Ein Regler ändert den Bus live ohne Neuladen des Instruments.',
  'MIDI export':
    'Die Bibliothek midi-writer-js schreibt die geladenen Noten als MIDI-Datei. Ein Guitar-Pro-Writer speichert dieselben Noten als Guitar-Pro-Datei.',
  'Free and Pro':
    'Spiele integrierte Songs, lies Liedtexte und Tabs und nutze das Stimmgerät kostenlos. In der Web-App sind alle Funktionen verfügbar.',
  'Guitar Upscale Pro':
    'Jeder Build enthält jede Funktion. Die Android-App verbirgt die Pro-Funktionen, bis Google Play Billing auf dem Telefon den Kauf meldet.',
  'Install and offline':
    'Ein Service Worker speichert Seiten, Code und Songs für die Nutzung offline. Die Android-App trägt den statischen Build und ihre Klänge in der APK.',
  'iPhone app':
    'Capacitor packt denselben statischen Build in ein iOS-Projekt mit Plugins in Swift. StoreKit verkauft die Käufe, und AdMob zeigt Werbung nach der Tracking-Abfrage.',
  'Screen layout':
    'React-Komponenten schweben über der Canvas des Griffbretts im Vollbild. Eine Einstellung setzt die Akkorde nach links oder rechts.',
  'Play panel':
    'Ein Player geht im Takt des Workers durch die Notenspur und schickt jede Note auf den Bus. Das Akkordpanel holt seine Griffe von den Workern der Griffsuche. Die gemeinsame React-Lautstärkeregelung öffnet ein verankertes MUI-Popover; Regler und Stummschaltung ändern die Wiedergabelautstärke in Redux. Ein temporärer React-Layoutzustand blendet Griffdiagramme und zusätzliche Wiedergabesteuerungen im Hochformat aus, ohne den Songzustand zu ändern. Capacitor-Plugins fordern die native Ausrichtung an; im Web hängt die Sperre vom Browser ab. Im Querformat blendet die Vollbildansicht weitere Bedienelemente bei Bedarf ein und verwendet dieselbe Wiedergabesteuerung weiter. Automatisch drehen erlaubt alle unterstützten Sensorausrichtungen und wählt anhand des Anzeigebereichs das Hoch- oder Querformat-Layout. Halte im Vollbild mit Liedtext die Ausrichtungstaste gedrückt, um Automatisch drehen, Querformat oder Hochformat zu wählen.',
  'Easy and Pro mode':
    'Ein Filter im Player lässt bei Easy nur die Akkordereignisse durch. Ein Song ohne Akkorde spielt ganz.',
  'Song links':
    'Das Menü baut aus dem Songnamen eine Suchadresse für jede Seite. Die Seite öffnet sich in einem neuen Tab oder im Browser von Android.',
  'Built-in songs admin':
    'Die Adminseite und das Telefon des Inhabers schreiben Songs in Cloudflare KV. Die Route für das Telefon prüft einen Entwicklerschlüssel und startet einen Deploy über GitHub Actions.',
  Settings:
    'Redux Toolkit hält jede Einstellung, und redux-persist speichert sie im Browser. Die Engine liest eine einfache Kopie außerhalb von React.',
  'Android updates':
    'Der Build von GitHub fragt GitHub Releases beim Start und bei der Rückkehr nach einer neueren APK. Ein natives Plugin lädt sie und öffnet den Installer.',
  Ads: 'AdMob zeigt Banner und Vollbildwerbung in den Apps. Ein Kauf von Remove ads in Google Play oder der Entwicklerschlüssel auf dem Telefon schaltet sie ab.',
  Languages:
    'i18next hält den App-Text in 10 Katalogen und folgt der Sprache von Telefon oder Browser. Die Lernseiten entstehen je Sprache unter einem eigenen Pfad.',
  'Recovering sound downloads':
    'Der Zustand der Sound-Bereitschaft speichert Ladefehler und lädt die Samples erneut. Das Schließen der Meldung ändert die Anzeige, ohne einen aktiven Download abzubrechen.',
};

export default features;
