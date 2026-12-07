import type { Arch } from '../../types';

const design: Arch['design'] = {
  scale: [
    'Ein APK für Android-Handys und Google TV, eine Person pro Installation. Die Bibliotheken werden auf dem Gerät indiziert.',
    'Der Videoscan liest nur Namen, ohne Tags, sodass ein großes Laufwerk ohne Öffnen jeder Datei indiziert wird.',
    'Zwei ABIs werden ausgeliefert, armeabi-v7a und arm64-v8a, damit das APK mit libVLC klein bleibt.',
  ],
  data: [
    'SQLite auf dem Gerät: positions.db, library.db, books.db, book-places.db und videos.db.',
    'positions.db schlüsselt eine Zeile nach der URI ohne NAS-Login, eine USB-Datei zusätzlich nach Name und Größe.',
    'Das Android-Backup behält Positionen und Buchstellen, lässt aber nas.xml und die Datenbanken mit NAS-Login weg.',
  ],
  interfaces: [
    'libVLC liest file://, content:// und smb://. Ein Media3 MediaSessionService liefert die Benachrichtigung, den Sperrbildschirm und die Bluetooth-Tasten.',
    'Sprache nutzt den SpeechRecognizer auf dem Gerät, und sherpa-onnx erkennt die Weckphrase Hey Lumi. Guitar Upscale öffnet sich über einen Android-VIEW-Link.',
    'Das Online-Modul ruft MusicBrainz und Wikidata auf, YouTube über yt-dlp, nur im GitHub-APK.',
  ],
  reliability: [
    'Der Player speichert die Position alle 5 Sekunden, bei Pause, Stopp und Beenden, ein Absturz kostet also Sekunden.',
    'ScanWorker läuft über WorkManager bei einem neuen Ordner, beim Start und täglich im WLAN, die Abfragen laufen langsam in einem Worker-Thread.',
    'Ein Bluetooth-Gerät, das nichts abspielt, schickt den Ton zurück an den Lautsprecher.',
  ],
  security: [
    'Kein Konto und kein eigener Server. Namen und Tags bleiben auf dem Gerät.',
    'Die NAS-Liste mit Passwörtern liegt in nas.xml, die das Android-Backup auslässt.',
    'SponsorBlock bekommt nur ein Hash-Präfix der YouTube-ID. Das Weck-Mikrofon läuft als Vordergrunddienst.',
  ],
  performance: [
    'libVLC spielt jede Datei direkt, und ein Media3-Player umhüllt es für Audio, ein Motor bedient also Video und Musik.',
    'LoudnessGate gibt dem Schlüsselwortmodell nur laute Frames und die halbe Sekunde davor, ein ruhiger Raum überspringt es.',
    'Cover werden in ihrer Größe mit Cache dekodiert, und der Wortindex führt jedes Wort einmal mit seinen Büchern.',
  ],
  operations: [
    'Ein Push auf main startet Checks und Release nebeneinander. Release signiert das APK und veröffentlicht es, sobald Checks bestehen.',
    'Jeder Build-Runner behält seinen Gradle-Zustand, Gradle baut also nur Geändertes neu. Die Release-Liste behält die neuesten 3.',
    'Das APK aktualisiert sich beim Start aus GitHub Releases. Das Play-Bundle lässt den Updater und das Online-Modul weg.',
  ],
  tradeoffs: [
    'Natives Kotlin mit einfachen Views statt Expo, weil der Player eine libVLC-View ist, die Fernbedienungstasten und Fokus steuern.',
    'libVLC unverändert statt Media3 ExoPlayer, für MKV-Spuren, SMB-Browsing und Windows-1251-Untertitel, um den Preis eines LGPL-Hinweises und eines großen APK.',
    'SMB über libVLC statt einer eigenen Bibliothek, also ohne zusätzliche Abhängigkeit, aber ein NAS-Listing liefert keine Dateigröße.',
    'Ein Pro-Kauf statt eines Abos pro App, damit eine Prüfung, Entitled.pro(), jeden Bildschirm schaltet.',
  ],
};

export default design;
