import playback from './playback.json';
import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Direct folder browsing and playback':
    'USB-Ordner öffnen sich über das Dateisystem von Android, und libVLC durchsucht die SMB-Freigaben. Die gespeicherte NAS-Liste bleibt auf dem Gerät und außerhalb der Android-Sicherung. Die Baumaktualisierung speichert die IDs geöffneter Ordner und den Fokus getrennt in den Geräteeinstellungen (Android) oder im lokalen Speicher (webOS und Desktop). Nur diese Zweige werden wieder geöffnet; veraltete automatische Öffnungsvorgänge werden ignoriert. Fehlt das Ziel im zwischengespeicherten Baum, wird die Liste einmal aktualisiert. Die iPhone-Musikansicht erstellt eine temporäre Zeile aus der aktiven Warteschlange, ohne die Mediathek zu verändern. Die nächste Version beschränkt die IDs der geöffneten Ordner auf den gewählten Pfad; verspätete Listen können geschlossene Zweige nicht erneut öffnen.',
  'Compact lists':
    'Es gibt nur die Zeilen nahe am Bildschirm, auf Android über ListView und auf der Seite über eine virtuelle Liste. Ein Wechsel gibt diesen Zeilen an Ort und Stelle ihre neue Höhe, daher lädt kein Bild neu. Die Zeile im Fokus oder die erste sichtbare behält ihren Platz. Unter Android bleiben in der kompakten Ansicht über und unter dem Dateinamen je 4 dp frei. Auf dem Desktop reserviert die virtuelle Liste 64 px pro Datei und 76 px für das Suchfeld.',
  Queue:
    'Die Taste auf dem Startbildschirm drückt die Taste der Musikleiste, daher gibt es nur einen Weg in die Warteschlange. Die Liste zeichnet nur Zeilen nahe am Bildschirm, getestet mit 100.000 Songs. Nach dem Schließen liegt der Fokus wieder auf der gedrückten Taste.',
  'Play next and Add to queue':
    'Jeder eingereihte Song trägt eine Markierung und eine eigene Kennung, daher kann derselbe Song zweimal in der Warteschlange stehen. Der nächste kommt ans Ende der markierten Gruppe hinter dem laufenden Titel. Die Zufallswiedergabe bewegt nur Songs ohne Markierung. Das Player-Element bleibt, daher startet die Wiedergabe nicht neu.',
  'List item context menus':
    'Android und die gemeinsame webOS-/Desktop-Seite erstellen Aktionen anhand der ausgewählten Zeile, nicht anhand des gerade wiedergegebenen Elements. Wiedergabe, Eigenschaften sowie unterstützte Aktionen zum Kopieren, zur Warteschlange und zu Favoriten bleiben an diese Zeile gebunden. Nur die Desktop-App nutzt den nativen Dienst, um die ausgewählte Datei im Explorer oder Finder anzuzeigen.',
  Resume: 'Der Player sucht die gespeicherte Position für die gewählte Datei.',
  ...playback.de,
  'Subtitles and audio':
    'libVLC listet die eingebetteten Spuren und die Untertiteldateien im Ordner. Text-Untertitel gelten als UTF-8 und sonst als Windows-1251.',
  Controls:
    'Der Player steuert Sprünge und Tempo in libVLC; ein Warteschlangen-Modul hält Reihenfolge, Zufall und Wiederholung. Der Hörbuchplayer bietet beschriftete Sprünge von ±5/10/30 s, separate Zurück/Weiter-Kapitel-Tasten und Aktionen für das vorherige/nächste Buch. Kapitel- und Buchwechsel erfordern Bestätigung; Zeitsprünge erfolgen sofort. Android begrenzt Zeitsprünge auf das aktuelle Kapitel und zeigt den Gesamtfortschritt schreibgeschützt; der gemeinsame webOS-/Desktop-Player nutzt dieselbe Kapitel- und Buchnavigation. Android speichert Zufall, Wiederholung und Audiotempo in SharedPreferences; Hörbuchwarteschlangen schalten Zufall und Wiederholung vorübergehend aus, ohne gespeicherte Musikeinstellungen zu überschreiben. iOS speichert Zufall, Wiederholung und Hörbuchtempo in UserDefaults; webOS und Desktop speichern Modi, Tempo und lokale Lautstärke in localStorage. Die lokale Player-Lautstärke ist von der Systemlautstärke getrennt.',
  Updates:
    'Beim Start liest die APK das neueste Release auf GitHub und lädt eine neuere APK. Der Android-Installer fragt dann nach der Bestätigung.',
  Ads: 'AdMob zeigt das Banner auf dem Handy nach Googles Einwilligungsformular. Eine Prüfung blendet es nach dem Kauf von Werbung entfernen oder Pro aus, und ein TV zeigt keins.',
  Languages:
    'Android-String-Ressourcen halten die 9 Sprachen. Die Sprach-API von AppCompat setzt die Wahl aus den Einstellungen oder die Gerätesprache um.',
  'Touch on a phone':
    'Eine Gestenebene über dem Video macht aus Tippen und Wischen Sprünge, Suchen, Helligkeit und Lautstärke. Die TV-Fernbedienung übergeht diese Ebene.',
  'Panel buttons':
    'Die gewählte Auswahl bleibt in den Player-Einstellungen auf dem Gerät. Der Player baut daraus seine Tastenreihe, und libVLC skaliert das Bild. Android filtert die gespeicherte Tastenauswahl; die gemeinsame webOS- und Desktop-Seite filtert die tatsächlich eingebundenen Steuerelemente. Das Menü öffnet sich an seiner Taste und schließt, ohne darunterliegende Aktionen auszulösen. Sind die Filmsteuerungen ausgeblendet, hält OK auf der Fernbedienung oder die Eingabetaste den Film an oder setzt ihn fort. Die Schaltfläche Zurück erscheint bei pausierter Wiedergabe. Sie und die Zurück-Taste der Fernbedienung führen zur Liste.',
  'Sponsor skip':
    'Der Player liest die SponsorBlock-Kapitel in der Datei oder fragt die SponsorBlock-API über einen Hash der Video-ID. libVLC springt dann über jedes Segment.',
  'Phone speaker':
    'Eine stille Tonspur mit dem eingebauten Lautsprecher als Ziel zieht den Ton von libVLC mit. Eine Prüfung jede Sekunde holt den Ton von stummem Bluetooth zurück.',
  Look: 'Schlichte Android Views aus Code teilen einen Satz aus Farben, Schrift und Fokuspille. Im Lumière-Logo zerlegt das Wiedergabesymbol weißes Licht in die Farben des App-Symbols.',
  'Music library':
    'Ein WorkManager-Job geht jeden Ordner durch und liest die Tags über libVLC. Die Songs landen in SQLite auf dem Gerät und außerhalb der Android-Sicherung.',
  'Music player':
    'Eine Media3-Sitzung spielt die Songs über libVLC ohne Video. Sie zeichnet die Benachrichtigung und den Sperrbildschirm, und die Leiste folgt ihr auf jedem Bildschirm. Android kombiniert Audiofokus und Aufnahmemetadaten, nicht Audiodaten oder App-Identitäten. Spracherkennung im gemeinsamen Aktivierungswort-Format mit 16 kHz in Mono ist auf den Audiofokus angewiesen.',
  'MusicBrainz and YouTube':
    'MusicBrainz nennt Songs, Künstler und Alben. yt-dlp läuft in Python über Chaquopy und holt den Ton von YouTube, im APK von GitHub.',
  Audiobooks:
    'Der Scan gruppiert Audiodateien anhand von OPF-Metadaten, Tags und Ordnernamen zu Büchern. Android BookScreen und der gemeinsame webOS-/Desktop-Buchplayer zeigen Cover, Kapitelliste und Gesamtfortschritt. Eingebettete Kapitelmarken werden verwendet, sonst gilt jede Audiodatei als Kapitel. Die Kapitelleiste springt nur innerhalb des aktuellen Kapitels; die Gesamtanzeige ist schreibgeschützt. Wechsel zum vorherigen/nächsten Kapitel oder Buch erfordern Bestätigung; gespeicherte Positionen werden fortgesetzt. Auf Android und Google TV aktualisieren verspätet erkannte Kapitelmarken die Liste ohne Neustart der Wiedergabe. Auf Android, Google TV, webOS und dem Desktop spult die Auswahl der einzigen aktuellen Kapitelzeile das Buch nicht zurück. Auf Android, Google TV, LG webOS und Desktop zeigt Hörbücher zuerst die Autoren. Unter Alle Bücher stehen auch Titel ohne bekannten Autor.',
  'Video library':
    'Der Scan speichert nur den Pfad jedes Videos in SQLite. Ein Parser liest Serie, Staffel und Folge aus den Namen, und Wikidata ergänzt weitere Namen. Das Handy liest und schreibt die Filmdaten des LG-Fernsehers in einer Datei neben den Filmen auf dem NAS, über SMB mit smbj.',
  'Find tabs':
    'Die Player-Leiste schickt einen Android-Link mit Künstler und Titel an Guitar Upscale. Die Taste erscheint nur, wenn Android diese App findet.',
  'Google Play build':
    'Ein zweiter Build-Typ lässt den Selbst-Updater, den vollen Dateizugriff und das Online-Modul weg. Google Play aktualisiert ihn dann.',
  'Voice commands':
    'sherpa-onnx hört Hey Lumi auf dem Handy, und die Spracherkennung von Android nimmt den Befehl. Ein Abgleich findet Song, Buch oder Video, und Sprachausgabe antwortet.',
  'Online music':
    'Das Online-Modul startet yt-dlp in Python über Chaquopy. MusicBrainz nennt die Songs und YouTube liefert den Ton, in der GitHub-APK auf einem 64-Bit-Handy.',
  'Lumiere Pro':
    'Google Play Billing verkauft ein Pro-Produkt, und die App fragt Google Play bei jedem Start. Eine Prüfung in der App öffnet die Sprachfunktionen und blendet das Banner aus.',
  'LG Magic Remote voice controls':
    'Der Player liest den diktierten Suchtext und verwirft offene Anfragen beim Titelwechsel.',
  'Desktop voice controls':
    'Mit deiner Zustimmung erkennt der Browser Sprache. Nur der Hauptframe darf das Mikrofon nutzen.',
  'LG webOS app':
    'Eine Webseite in TypeScript spielt über den Player des Fernsehers. Ein Node-Dienst im selben webOS-Paket liest USB-Sticks und das NAS über WebDAV und streamt die Dateien zur Seite.',
  'Optional library setup and NAS finder':
    'NasFind klopft im /24-Netz des Fernsehers an Port 445 und fragt per NetBIOS nach jedem Namen. Nach der Anmeldung listet libVLC die Freigaben, und die Mediathek-Ordner speichern die Art jedes Ordners in SharedPreferences.',
  'Windows and Mac app':
    'Electron führt die webOS-Seite und ihren Node-Dienst unverändert aus. Die Seite lädt von ihrem eigenen Ursprung lumiere://, und der Dienst zeigt den persönlichen Ordner und die Laufwerke statt USB-Sticks.',
  'Windows notification area':
    'Die Windows-Desktop-App lässt die Wiedergabe weiterlaufen, wenn ihr Fenster geschlossen wird. Das Symbol im Infobereich schaltet die Wiedergabe um; sein Menü öffnet das Fenster oder beendet die App.',
  'iPhone app':
    'Der iOS-17+-Client ist nativ mit SwiftUI und AVFoundation implementiert. Er verwendet Sicherheits-Lesezeichen für Ordner, speichert lokale Wiedergabepositionen, unterstützt Audiowiedergabe auf dem Sperrbildschirm und bietet lokalisierte Sprachbefehle sowie optionales Hey Lumi.',
  'Continue Watching':
    'Der Verlauf entsteht aus gespeicherten Wiedergabepositionen. Android Views und die gemeinsame Oberfläche für webOS und Desktop nutzen das Akkordeon des Designsystems. Die neueste Gruppe öffnet sich zuerst. Ein Filter zeigt die Einträge eines Typs als einfache Liste.',
  'Film look':
    'Eine Kornschicht über dem Video belastet den Decoder nicht, daher bleiben HDR und Hardware-Dekodierung. Ab Android 12 gibt der Player die Bildrate des Films an Surface.setFrameRate.',
  'Caught songs':
    'Ein Receiver im GitHub-APK prüft, dass SongCatcher den Fang geschickt hat, und speichert ihn in liked-songs.db. Ein Song aus den Ordnern verweist auf seine Datei, ein anderer behält seine YouTube-Adresse.',
  'Titles of films, series and books':
    'Die Filmsuche holt aus Wikidata den russischen und englischen Titel und das Jahr. Eine Funktion pro App baut die Zeile: Titles.label auf Android, titleLine auf webOS.',
  'Library scan':
    'Jeder Bibliotheksordner ist ein Job mit einer Phase. Eine Funktion rechnet aus den Jobs den fertigen Anteil und die Restzeit: ScanProgress.kt auf Android und scan-progress.ts auf webOS, mit denselben Tests. Ordner werden nach Gerät gruppiert, und 3 Gruppen laufen gleichzeitig. Beim Aktualisieren liest Lumiere den gewählten Ordner mit seinen Unterordnern. Schlägt das Lesen fehl, bleiben die gespeicherten Einträge erhalten.',
  'Play all and Shuffle all on a folder':
    'FolderPlay.kt auf Android und folder-play.ts auf webOS gehen den Ordner und jeden Unterordner in der Tiefe durch, in der Reihenfolge des Baums. Songs gehen in die Musikwarteschlange und Videos in die Videowarteschlange, der Zufallsmodus wird vorher gesetzt.',
  'Breadcrumbs and one level up or down':
    'CrumbTrail.kt auf Android und crumbs.ts auf webOS wählen die sichtbaren Brotkrumen: bis 4 jede, sonst die erste, Auslassungspunkte und die letzten zwei. Jeder Bildschirm merkt sich die Zeile für den Fokus, wenn er eine Ebene höher geht.',
  'Lumiere as the default player':
    'OpenActivity auf Android nimmt jede Video- und Musikdatei an und gibt die Leseberechtigung an den Player weiter. Auf dem Desktop registriert das Installationsprogramm die Typen, und die Seite holt die Datei einmal über /luna/opened und spielt sie aus ihrem Ordner. Unter Android scrollt Lumiere im Album oder in der Titelliste des Künstlers zum Lied. Fehlt es in der Bibliothek, zeigt Lumiere seinen Ordner unter „Geräte“. Bei Dateien aus Explorer oder Finder öffnet Lumiere immer den Ordner unter „Geräte“.',
  'Four home destinations and a content filter':
    'Startbereich und Medientypfilter sind unabhängige Zustände. Die Ordnersuche behält passende Dateien und deren übergeordnete Ordner; der Filter gilt auch für Alle abspielen und Zufallswiedergabe. Ziel- und Medientypauswahl sind getrennte, umrandete Steuerelemente mit 8 logischen Einheiten Abstand; der Fokus bleibt von der Auswahl unterscheidbar. Filme, Serien, Zeichentrick, Musik und Hörbücher erscheinen zuerst aufsteigend nach dem angezeigten Namen. Jede Bibliothek merkt sich ihre Sortierrichtung.',
  'Filter this list':
    'Android liest die Beschriftung aus dem Listenadapter, die gemeinsame Seite für webOS und Desktop aus der Zeile. Beide behalten die Zeilen, deren Beschriftung jedes eingegebene Wort enthält, unabhängig von Groß- und Kleinschreibung. Die Prüfung läuft in kurzen Abschnitten, damit eine lange Liste bedienbar bleibt. Ein gewählter Treffer führt die Aktion der ursprünglichen Zeile aus. Die Suche in allen Bibliotheken ist davon getrennt und liest den lokalen Index.',
  'Headset seeking':
    'Weiter und Zurück über Bluetooth oder das System wechseln bei Musik einmal pro Tastendruck den Titel und spulen in Hörbüchern und Filmen. Vor- und Rückspultasten spulen immer. Die gemeinsame Spulregel wandelt gelieferte Richtungsbefehle in kurze oder beschleunigte Schritte um, stoppt beim Loslassen und speichert die feste Schrittweite. Automatik sowie 5, 10 oder 30 Sekunden stehen direkt unter „Weitere Aktionen“ zur Auswahl.',
};

export default features;
