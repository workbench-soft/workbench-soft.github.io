import type { Catalog } from './types';

const de: Catalog = {
  ui: {
    meta: {
      title: 'Workbench Soft: Apps für Android, das Web, Windows und macOS',
      description:
        'Workbench Soft entwickelt Apps für Android, iPhone, das Web, Windows und macOS. Hier steht jedes Projekt mit seinen Funktionen, von Memories bis Sky Altar.',
      org: 'Ein Softwarestudio, das Apps für Android, iPhone, das Web, Windows und macOS baut.',
    },
    notFound: {
      title: 'Seite nicht gefunden',
      home: 'Zur Startseite',
    },
    nav: {
      menu: 'Menü',
      services: 'Leistungen',
      projects: 'Projekte',
      process: 'Ablauf',
      engineering: 'Technik',
      contact: 'Kontakt',
      main: 'Hauptmenü',
      search: 'Suche',
      searchLabel: 'Projekte und Funktionen durchsuchen',
      language: 'Sprache',
      skip: 'Zu den Projekten springen',
      games: 'Spiele',
      gamesPanel: 'Über die Spiele',
      tools: 'Tools',
      toolsPanel: 'Alle Tools',
      sites: 'Websites',
      clients: 'Unsere Kunden',
    },
    tools: {
      title: 'Kostenlose Online-Tools',
      intro: 'Nützliche Browser-Tools von Workbench Soft. Keine Installation nötig.',
      paintDescription:
        'Zeichnen und bearbeiten Sie Bilder mit Pinseln, Formen, Auswahlwerkzeugen, Zauberstab und weichem Kopierstempel. Ihre Bilder bleiben auf Ihrem Gerät.',
      openPaint: 'Paint öffnen',
    },
    hero: {
      status: 'Offen für Kundenprojekte',
      lines: ['Wir entwerfen,', 'bauen und liefern', 'Software.'],
      lead: 'Workbench Soft ist ein unabhängiges Studio. Es baut Apps für Android, iPhone, das Web, Windows und macOS und begleitet jede von der ersten Spezifikation bis in den Store, in die Suchergebnisse und durch die Updates danach.',
      start: 'Projekt starten',
      work: 'Arbeiten ansehen',
      projects: 'Projekte',
      features: 'Funktionen ausgeliefert',
      code: 'Zeilen Code',
      platforms: 'Plattformen',
      ads: 'Werbung auf den Studioseiten',
    },
    services: {
      title: 'Was das Studio für Sie baut',
      intro: 'Das Team hinter den Apps unten baut auch Ihre. Jeder Bereich verlinkt die Projekte, die ihn belegen.',
    },
    projects: {
      title: 'Die Arbeit, Funktion für Funktion',
      intro:
        'Jedes Projekt unten zeigt, was es für die Person tut, die es nutzt. Drücken Sie {key}, um jede Funktion zu finden.',
      filter: 'Projekte filtern',
      all: 'Alle',
      find: 'Funktion finden',
      searchTouch: 'Tippen Sie auf „Funktion finden“, um jede Funktion zu finden.',
      index: 'Projektübersicht',
      features: 'Funktionen',
      platforms: 'Plattformen',
      stack: 'Technik',
      shot: 'Bildschirm {n} von {name}',
      more: 'Alle {n} zeigen',
      less: 'Weniger zeigen',
      openSource: 'Open Source',
      source: 'Quellcode',
      arch: {
        title: 'So ist es gebaut',
        parts: 'Bausteine',
        flow: 'Datenfluss',
        links: 'Verbunden mit',
        design: {
          scale: 'Umfang und Grenzen',
          data: 'Daten',
          interfaces: 'Schnittstellen',
          reliability: 'Zuverlässigkeit',
          security: 'Sicherheit und Datenschutz',
          performance: 'Leistung',
          operations: 'Build und Release',
          tradeoffs: 'Abwägungen',
        },
      },
      kinds: {
        app: 'Apps für Menschen',
        tool: 'Werkzeuge für Entwickler',
        client: 'Entwicklung für Kunden',
        internal: 'Interne Werkzeuge des Studios',
        archive: 'Archiv',
      },
    },
    process: {
      title: 'Von der ersten Spezifikation bis in den Store',
      intro:
        'Jedes Projekt oben ging durch dieselben Schritte. Ein Kundenprojekt geht sie auch, und der Kunde sieht jeden davon.',
    },
    contact: {
      title: 'Eine App im Kopf?',
      intro: 'Sagen Sie dem Studio, was es bauen soll: Idee, Plattformen und Termin.',
      order: 'App bestellen',
      message: 'Was gebaut werden soll',
      placeholder: 'Eine App für …, auf Android und im Web, bis März.',
      email: 'Ihre E-Mail für die Antwort',
      name: 'Name, wenn Sie möchten',
      send: 'Auftrag senden',
      sending: 'Wird gesendet…',
      sent: 'Danke, der Auftrag ist beim Studio angekommen. Die Antwort kommt per E-Mail.',
      failed: 'Der Auftrag ging nicht raus. Schreiben Sie an {email}.',
      or: 'Lieber mit dem eigenen Mailprogramm? Schreiben Sie an {email}',
      copy: 'Kopieren',
      copied: 'Kopiert',
      subject: 'Ein Projekt für Workbench Soft',
    },
    palette: {
      results: 'Ergebnisse',
      empty: 'Kein Treffer. Versuchen Sie ein anderes Wort.',
      project: 'Projekt',
      feature: 'Funktion',
      close: 'Schließen',
    },
    footer: {
      noAds: 'Die Studioseiten zeigen keine Werbung, nur die Astrologie-Artikel.',
      releases: 'Releases',
      privacy: 'Datenschutz',
      about: 'Über uns',
    },
    technologies: 'Technologien',
  },
  services: [
    {
      title: 'Mobile Apps',
      text: 'Apps für Android und iPhone in React Native und Expo. Hintergrunddienste, Aktivierungswörter, Karten, Offline-Daten und In-App-Käufe. Veröffentlicht bei Google Play oder als APK, das sich selbst aktualisiert.',
    },
    {
      title: 'Web-Apps und PWAs',
      text: 'Apps in Next.js, React und Astro, die sich auf dem Startbildschirm installieren und ohne Netz öffnen. Gehostet auf Cloudflare Workers, mit Seiten, die Suchmaschinen indexieren.',
    },
    {
      title: 'Desktop- und Systemwerkzeuge',
      text: 'Native Apps in Rust und Tauri für Windows und macOS. Tastatur-Hooks, Symbole im Infobereich, Dateisortierung mit Rückgängig und Installer, die sich selbst aktualisieren.',
    },
    {
      title: 'Karten, Sprache und Audio',
      text: 'Live-Karten mit Routen Schritt für Schritt. Aktivierungswörter und Spracherkennung offline. Synthesizer, Effekte und MIDI im Browser.',
    },
    {
      title: 'Start und Wachstum',
      text: 'Eintrag und Release bei Google Play, Search Console, Sitemaps und strukturierte Daten. AdMob und AdSense mit Einwilligungsdialog, danach ein Plan für die ersten Nutzer.',
    },
    {
      title: 'Engineering und KI-Werkzeuge',
      text: 'CI auf Ihrer eigenen Hardware, gemeinsame GitHub Actions und Skills, mit denen Coding-Agenten den Regeln eines Teams folgen, vom Ticket bis zum Merge.',
    },
  ],
  steps: [
    {
      title: 'Spezifikation',
      text: 'Jede Funktion beginnt als schriftliche Spezifikation im Repo: was sie für die Person tut, die Abläufe und die Grenzen. Sie lesen und genehmigen dieselbe Datei.',
    },
    {
      title: 'Entwicklung',
      text: 'Die Arbeit läuft auf einem eigenen Branch, mit eigener Datenbank, eigenem Port und Emulator. Jeder Schritt ist ein Commit mit bestandenen Prüfungen.',
    },
    {
      title: 'Review und Auslieferung',
      text: 'Ein Pull Request mit Diagrammen der Nutzerabläufe, dann CI. Grüne Prüfungen führen zum Merge, und die Doku ändert sich im selben PR.',
    },
    {
      title: 'Start und Betrieb',
      text: 'Release im Store, Sucheinrichtung und Updates in der App. README, Architektur und Funktionsdoku bleiben nach jeder Änderung korrekt.',
    },
  ],
  projects: {
    baristep: {
      tagline: 'Kaffee wie im Café, Schritt für Schritt.',
      lede: 'Lerne Espresso und Latte-Art mit bebilderten Schritten, Timern, Tassenwinkeln und Gießvideos für eine oder zwei Tassen.',
      links: ['Downloads'],
      groups: [
        {
          features: [
            [
              'Kaffeeanleitung',
              'Cappuccino mit Schokolade und Latte mit Herz, Tulpe oder Blatt für 1 oder 2 Tassen. Gemalte Schritte, Timer und gespeicherte Häkchen führen durch jedes Getränk. Beim Gießen stehen Tassenwinkel und Kannenhöhe dabei. Kreis und Herz haben stumme Videos in Schleife; die anderen 33 Szenen zeigen Bilder.',
            ],
            [
              'Versionen und Updates',
              'Android sucht beim Start und bei der Rückkehr nach einem neuen GitHub-APK. Das Menü zeigt die Version und prüft manuell; Downloads zeigen den Fortschritt. iOS und Web enthalten keinen APK-Updater.',
            ],
          ],
        },
      ],
    },
    memories: {
      tagline: 'Entdecke deine schönsten Erinnerungen, ohne deine Privatsphäre aufzugeben.',
      lede: 'Tägliche Fotorückblicke vom eigenen NAS, Suche nach Personen und Bildinhalten, Reisekarten, Bildbearbeitung und geteilte Alben – die Originale bleiben zu Hause.',
      links: ['Website öffnen', 'App Store'],
      groups: [
        {
          features: [
            [
              'Tägliche Erinnerung',
              'Eine Mitteilung zur gewählten Zeit nennt Jahr und Ort, etwa „Vor 3 Jahren in Japan“. Reisen ins Ausland kommen zuerst.',
            ],
            [
              'Heute',
              'Dieser Monat und Tag in jedem Jahr der Bibliothek. Ein Tipp auf das Datum wählt einen anderen Tag.',
            ],
            [
              'Reisen',
              'Mehrere Tage mit Fotos im Ausland werden zu einer Reise. Ein Link öffnet ihre Fotos vom ersten bis zum letzten Tag.',
            ],
            [
              'Fotos',
              'Alle Fotos und Videos, neueste zuerst, mit einer Überschrift pro Tag. Das Archiv listet jedes Jahr und jeden Monat mit Anzahl.',
            ],
            ['Nach Ort filtern', 'Jeder Tag nennt, wo er war. Eine Filterleiste sucht Orte und wählt Geräte.'],
            [
              'Kamera- und Drohnenaufnahmen',
              'Aufnahmen einer Kamera oder Drohne bekommen eine eigene Gruppe neben den Handyfotos.',
            ],
            [
              'Zoom mit zwei Fingern',
              'Eine Fingergeste setzt 1 bis 6 Kacheln pro Zeile, für jedes Raster und über Neustarts hinweg.',
            ],
            [
              'Viele auf einmal senden',
              'Langes Drücken startet die Auswahl. Die gewählten Fotos gehen in einem Teilen an jede App.',
            ],
            [
              'Album-Links',
              'Gewählte Fotos werden zu einem Link. Die andere Person öffnet das Album im Browser, ohne App und ohne Konto.',
            ],
            [
              'Memories im Browser',
              'Das NAS liefert die App an Computer im Tailnet, mit allen Fotos und demselben Sortieren und Bearbeiten wie am Handy.',
            ],
            [
              'Ordnen',
              'Schrittkarten sortieren die Fotos auf dem Handy, verschieben sie in Datumsordner auf dem NAS und machen das Handy frei.',
            ],
            [
              'Import aus Google Fotos',
              'Fotos in Google Fotos auswählen, und die App lädt sie nach DCIM, von wo sie auf das NAS gehen.',
            ],
            [
              'Auf dem NAS sortieren',
              'Gewählte NAS-Dateien bekommen Datumsnamen und Ordner, auf dem NAS und im Index zugleich.',
            ],
            ['Betrachter', 'Fotos und Videos im Vollbild, mit Wischen zum nächsten. Videos laufen direkt vom NAS.'],
            [
              'Mit dem NAS verbinden',
              'Die App findet das NAS im WLAN. Eine Anmeldung öffnet den Fotoordner über WebDAV.',
            ],
            ['Unterwegs', 'Eine zweite Adresse über Tailscale erreicht das NAS, ohne es ins Internet zu öffnen.'],
            [
              'Sync-Fortschritt',
              'Ein Banner zeigt, was Handy und NAS-Index enthalten, was gerade läuft und was als Nächstes kommt.',
            ],
            [
              'Mobile Daten',
              'Vor dem ersten Sync über mobile Daten fragt die App. Ein Schalter in den Einstellungen ändert die Antwort.',
            ],
            [
              'Index auf dem NAS',
              'Ein Indexer auf dem NAS liest die Fotos von der eigenen Platte, viel schneller als ein Sync über WebDAV.',
            ],
            [
              'Umzug auf ein neues Handy',
              'Das neue Handy übernimmt den Index vom alten, statt eines ersten Syncs, der Stunden dauert.',
            ],
            ['Sprache', 'Die App folgt der Sprache des Handys. Ab Android 13 lässt sie sich pro App einstellen.'],
            ['Hell und dunkel', 'Folgt dem Handy oder einer festen Wahl in den Einstellungen.'],
            [
              'Werbung entfernen',
              'Ein einmaliger Kauf bei Google Play blendet die Werbung auf jedem Handy mit demselben Google-Konto aus.',
            ],
            [
              'Memories Pro',
              'Gratis: die 3 Personen mit den meisten Fotos, 5 Suchen nach dem Bildinhalt pro Monat und Bearbeiten. Ein Kauf für A$7.99 auf Android schaltet jede Person, die Suche ohne Limit, Album-Links, die Duplikatprüfung, die Reiseliste, die Ortskarte und Zeichnen frei und blendet die Werbung aus.',
            ],
            [
              'Sortierer am Computer',
              'Die Desktop-App sortiert einen Ordner in dieselben Jahr-, Ort- und Tagesordner wie das Telefon.',
            ],
            ['Archiv', 'Jedes Jahr und jeder Monat mit der Zahl der Fotos. Ein Tipp öffnet den ganzen Monat.'],
            [
              'Reiseliste und Ortskarte',
              'Das Archiv listet Auslandsreisen und Roadtrips und zeigt jedes Foto mit GPS auf einer Karte, nach Jahr.',
            ],
            [
              'Personen',
              'Das NAS gruppiert Gesichter nach Person, benannte zuerst. Unbekannte Gesichter lassen sich direkt auf ihrer Karte mit einer benannten Person zusammenführen.',
            ],
            [
              'Tagebuch über eine Person',
              'Notizen dazu, was eine Person getan und gesagt hat, mit Datum und Alter. Tippe auf eine Notiz, um sie zu ändern oder zu löschen, und füge Fotos und Videos vom Handy oder aus der Bibliothek hinzu. Neben jeder Notiz stehen die Fotos dieses Tages, und ein verknüpftes Google Doc bleibt in beide Richtungen gleich.',
            ],
            [
              'Suche nach dem, was ein Foto zeigt',
              'Finde einen Hund, eine Kirche, einen Pass, Rot oder Wolken und kombiniere das mit einer Person oder einem Ort wie Kiama. Das NAS erkennt die Dinge selbst, ohne Cloud.',
            ],
            [
              'Ereignisordner in jedem Dateibrowser',
              'Ein Wort in Klammern an den Ordnernamen hängen, und das NAS sammelt Links auf diese Ordner, sodass der Windows Explorer, ein Mac oder eine Datei-App auf dem Handy sie öffnet. Kameraclips bekommen einen Link in ihrem Ereignis.',
            ],
            [
              'Seite zum Indexfortschritt',
              'Eine Seite auf dem NAS zeigt, wie weit Gesichtserkennung und Indexer sind.',
            ],
            [
              'Alben über eine Person',
              'Ein Album über ein Kind öffnet sich als Sammelbuch, ein Kapitel pro Lebensjahr.',
            ],
            ['Foto drehen', 'Ein liegendes Foto wird in der Datei auf dem NAS aufgerichtet.'],
            [
              'Foto bearbeiten',
              'Memories und Shuttrix nutzen denselben Editor zum Zuschneiden, Drehen, Zeichnen und Beschriften. Auf Android ersetzt Speichern JPEG, PNG oder WebP; Kopie speichern behält die Quelle. Der Browser lädt eine Kopie herunter.',
            ],
            ['Neues Bild malen', 'Der Pinsel in Heute öffnet ein leeres Blatt mit allen Werkzeugen.'],
            ['Fotos auf dem Telefon', 'Telefonfotos erscheinen in jedem Raster, und Ordnen lädt sie aufs NAS.'],
            ['Einstellungen', 'Eine Zeile pro Bereich mit seinem Wert: Erinnerungen, Galerie, NAS, Zuhause.'],
            [
              'Duplikate auf dem NAS',
              'Paare mit gleicher Aufnahmezeit und Größe nebeneinander, um die Kopie zu löschen.',
            ],
            ['Updates', 'Der Build außerhalb eines Stores findet, lädt und installiert seine neue Version.'],
            [
              'Licht, Unschärfe und Schriften',
              'Belichtung von −6 bis +6 EV, Farbton, Schatten und Lichter. Elliptische Hintergrundunschärfe und Tilt-Shift mit einstellbarem scharfem Bereich. Beschriftungen bieten serifenlose, Serifenschrift und Monospace. Aufnahmeparameter bleiben ausgeschlossen.',
            ],
            [
              'Auf dem iPhone',
              'Dieselbe App auf dem iPhone: NAS, dieser Tag in früheren Jahren, der Editor mit Sichern in Fotos und Käufe im App Store. Das Sortieren des Kameraordners bleibt auf Android.',
            ],
            [
              'Ausgewählte Telefonkopien beim Aufräumen behalten',
              'Prüfen Sie bestätigte Telefonkopien vor dem Löschen, wählen Sie zu behaltende Dateien ab und sehen Sie Anzahl und Größe der Auswahl. Nur ausgewählte Kopien werden am NAS nochmals geprüft.',
            ],
            [
              'Medien öffentlicher Alben erneut laden',
              'Betrachter öffentlicher Alben können nicht verfügbare Medien erneut laden oder herunterladen. Schließen stellt den Fokus wieder her; verspätete Antworten ändern die Auswahl nicht.',
            ],
          ],
        },
      ],
    },
    spotthecam: {
      tagline: 'Höre Blitzerwarnungen, ohne das Handy aus der Tasche zu holen.',
      lede: 'Nach Aktivierung der Hintergrundwarnungen meldet Android Blitzer und Tempolimits auch bei gesperrtem Bildschirm, ohne die App vor jeder Fahrt zu öffnen. Offizielle Standorte in Australien und Neuseeland, Sprachnavigation und Fahrtenbuch.',
      links: ['spotthecam.com', 'App Store'],
      groups: [
        {
          title: 'Auf der Karte, in jedem Browser',
          features: [
            [
              'Aktuelle Limits',
              'Jeder Blitzer zeigt das Limit in diesem Moment. In einer Schulzone folgt die Zahl dem Zeitplan der Zone.',
            ],
            ['Suche nach Vorort', 'Geben Sie einen Vorort ein, und die Karte fliegt zu seinen Blitzern.'],
            ['Blitzertypen', 'Ein Druck behält nur die Typen, die Sie brauchen. Der Browser merkt sich die Wahl.'],
            [
              'Mir folgen',
              'Die Karte folgt Ihnen und dreht sich in Fahrtrichtung. Straßennamen und Schilder bleiben aufrecht.',
            ],
            [
              'Blitzerdetails',
              'Eine Markierung zeigt Typ, Adresse, aktuelles Limit und einen Link zur offiziellen Quelle.',
            ],
            [
              'Offline nutzbar',
              'Die Blitzerliste und jeder geöffnete Kartenbereich bleiben auf dem Gerät. Sie installiert sich als App.',
            ],
            ['Helle und dunkle Karte', 'Auto passt sich dem Gerät an, oder wählen Sie im Zahnradmenü.'],
            ['Sprachen', 'Die Karte und die Android-App in 9 Sprachen.'],
            [
              'Seiten und Werbung',
              'Seiten Über, Wie, Typen, Quellen und Bedingungen, eine Seite pro Kamera, ein Banner unter der Karte.',
            ],
            [
              'Kartenaktionen erneut versuchen',
              'Fehlgeschlagene Adresssuchen lassen sich ohne Verlust des Kartenpunkts wiederholen. Name und Ort bleiben für erneute Änderungen an Favoriten erhalten; Ortsvorschläge funktionieren per Tastatur und Berührung.',
            ],
          ],
        },
        {
          title: 'Android-App',
          features: [
            [
              'Tempoanzeige',
              'Tempo und Limit erscheinen nur im Auto. Bahn- und Flugerkennung schaltet Straßenansagen stumm. Bei Straßen mit mph nutzen Anzeige und Stimme Meilen pro Stunde.',
            ],
            [
              'Blitzerwarnungen',
              'Ein Ton etwa 20 Sekunden vorher, dann „Blitzer voraus. Limit 60.“ Auch auf dem Sperrbildschirm, mit einem Hinweis auf Blitzer auf der anderen Straßenseite.',
            ],
            [
              'Warnungen bleiben bereit',
              'Warnungen laufen zwischen Fahrten weiter und nachdem Android die App neu startet.',
            ],
            ['Zu schnell', '„Sie fahren 72. Bitte langsamer.“ Nur nahe Blitzern oder auf jeder Straße.'],
            ['Schulzonen', 'Das Limit folgt den Zeiten der Zone und den Schulterminen in NSW.'],
            [
              'Laute Warnungen',
              'Volle Lautstärke aus dem Handylautsprecher, auch lautlos oder mit Bluetooth. Jeder Teil hat einen Schalter.',
            ],
            [
              'Leise über Musik',
              'Während Musik oder ein Podcast läuft, schweigt die Stimme, nennt nur echte Blitzer oder sagt alles. Messstellen haben einen eigenen Schalter.',
            ],
            ['Stimme des Autors', 'Eine Pro-Stimme, aufgenommen mit der eigenen Stimme des App-Machers.'],
            [
              'Straßen in der gewählten Stimme',
              'Mit Maisie, Ava oder Andrew klingen auch Straßennamen und ihr Tempolimit in dieser Stimme. Die Aufnahmen kommen von spotthecam.com, eine Straße ohne Aufnahme liest die Stimme des Telefons.',
            ],
            [
              'Fahrtenbuch',
              'Fahrten und Spaziergänge zeichnen sich selbst auf. Jede Fahrt zeigt gefahrene und gelaufene Kilometer getrennt. Jede Route zeigt Ihr Tempo an jedem Blitzer, grün oder rot. Das Tempo bleibt auf Ihrem Handy.',
            ],
            [
              'Fahrtlinie nach Limit',
              'Die Farbe der Fahrtlinie zeigt das Tempo im Vergleich zum Limit. Ein Tippen zeigt Tempo, Limit und Straße.',
            ],
            [
              'Fahrtstatistik',
              'Schnitt und Spitze, der Anteil der Fahrt über dem Limit und um wie viel, die Blitzer, an denen Sie zu schnell waren, und die Zeit im Stau. Ein Marker auf der Karte zeigt jeden Stau.',
            ],
            ['Fahrt teilen', 'Ein Link zeigt die Route in jedem Browser. „Teilen beenden“ löscht sie vom Server.'],
            ['Strecke', 'Große Ziffern zeigen die Kilometer der aktuellen Fahrt und die Summe des Tages.'],
            [
              'Routen Schritt für Schritt',
              'Die schnellste Reihenfolge der Stopps, Abbiegungen bei 500 m und 200 m angesagt, um den heutigen Verkehr herum. Nach falschem Abbiegen gibt es eine neue Route.',
            ],
            [
              'Routenoptionen',
              'Hin und zurück, zu Fuß oder ohne Mautstraßen. Favoriten wie Zuhause kommen mit einem Tipp auf die Route.',
            ],
            [
              'Hey Spot',
              '„Hey Spot, go to Bondi Beach, Manly and back.“ Ein Offline-Modell auf dem Handy hört die Aktivierungswörter.',
            ],
            ['Hey Spot, auf welcher Straße bin ich?', 'Die App sagt die Straße und ihr Limit an.'],
            ['Bildschirm bleibt an', 'Die Karte bleibt am Armaturenbrett hell, solange die App offen ist.'],
            [
              'Selbst-Update',
              'Das APK sucht bei GitHub nach einem neueren Release, mit Größe, Fortschritt und Abbrechen-Knopf.',
            ],
            [
              'SpotTheCam Pro',
              'Gratis: 3 Fahrten mit Autostart, die Statistik der letzten Fahrt und jede Woche die Stimme Ava oder Andrew. Ein einmaliger Kauf hebt jedes Limit auf und blendet die Werbung aus.',
            ],
          ],
        },
        {
          title: 'iPhone App',
          features: [
            ['Dieselbe App auf dem iPhone', 'Karte, Fahrten, Sprachwarnungen, Routen und Pro, jetzt im App Store.'],
          ],
        },
      ],
    },
    'guitar-upscale': {
      tagline: 'Sag den Songtitel und spiele mit Tabs, Akkorden und Text mit.',
      lede: 'Die Sprachsuche lädt verfügbare Tabs, Akkorde und synchronisierte Liedtexte automatisch. Spiele ein virtuelles Instrument, entdecke Tonleitern und Akkordgriffe, stimme die Gitarre, baue Mehrspur-Loops und exportiere MIDI.',
      links: ['guitar-upscale.com'],
      groups: [
        {
          features: [
            [
              'Griffbrett',
              'Das Griffbrett füllt den Bildschirm, markiert die Töne der Skala und spielt jeden Ton, den Sie antippen.',
            ],
            [
              'Skala, Stimmung und Kapodaster',
              'Ein Knopf nennt Tonart und Modus und öffnet die Auswahl für Skala, Stimmung und Kapodaster.',
            ],
            ['Stimmgerät', 'Hört über das Mikrofon, mit einer Skala, die mit dem Fenster wächst.'],
            ['Akkorde der Tonart', 'Ein Akkord pro Skalenton, etwa Em F#dim G Am Bm C D für e-Moll.'],
            ['Anschlag', 'Ein gehaltener Akkord schlägt ein Muster im Takt der Uhr an. Muster lassen sich bearbeiten.'],
            ['Songliste', 'Eingebaute Songs und Ihre eigenen. Songs, die zur aktuellen Skala passen, erscheinen grün.'],
            [
              'Sprachsuche',
              'Sagen Sie einen Songnamen. Die Wörter füllen die Suche, und eine Karte spielt den Treffer nach 4 s, außer Sie wählen einen anderen oder brechen ab.',
            ],
            ['Hey Guitar', '„Hey Guitar, play Metallica One.“ Die App antwortet „Listening“ und spielt ihn.'],
            [
              'MIDI-Aufnahme',
              'Nimmt die Töne und Akkorde auf, die Sie spielen. Töne, die die App selbst abspielt, bleiben aus der Aufnahme.',
            ],
            ['Looper', 'Kurze Loops auf mehreren Kanälen spielen zusammen.'],
            ['Quantisierung', 'Eine Länge von 1/1 bis 1/64 setzt Raster, Aufnahme und Looper, wie in Cubase.'],
            [
              'Piano Roll',
              'Noten zeichnen, verschieben, dehnen, kopieren und löschen. Das Lineal markiert Strophe, Refrain, Bridge und Solo.',
            ],
            [
              'Tab-Ansicht',
              'Eine Spur als Tabulatur im Stil von Guitar Pro, mit einem Abspielkopf, der dem Song folgt.',
            ],
            [
              'Akkordblatt',
              'Akkordnamen in Takten, die mit dem Song aufleuchten. Text mit Akkorden einfügen, und er richtet sich am Song aus.',
            ],
            [
              'Songs hochladen',
              'Guitar-Pro- und MIDI-Dateien kommen in Ihre Songliste. Eine MP3 findet ihren Song online, mit den Akkorden.',
            ],
            [
              'Song online finden',
              'Durchsucht 4 Songseiten auf einmal. Ein Song von Songsterr wird zur Guitar-Pro-Datei.',
            ],
            ['Akkord- und Skalenerkennung', 'Spielen Sie, und die App nennt den Akkord oder die Skala, die sie hört.'],
            ['Instrumente', 'Getrennte Instrumente für Melodie und Akkorde: Sitar, Banjo, Koto, Streicher und mehr.'],
            [
              'Effekte',
              'Hall und Delay, jeweils mit eigenem Schalter und Reglern. Der Klang ändert sich, während ein Regler sich bewegt.',
            ],
            ['MIDI-Export', 'Dateien werden heruntergeladen oder gehen über das Teilen-Menü hinaus.'],
            [
              'Guitar Upscale Pro',
              'Ein Kauf bei Google Play öffnet Aufnahme, Looper, Songimport und Suche sowie Designs in der Android-App und entfernt Werbung. Im Web sind alle Funktionen offen.',
            ],
            [
              'Installation und offline',
              'Eine PWA, die im Querformat als Vollbild öffnet. Das Android-APK aktualisiert sich selbst.',
            ],
            [
              'iPhone-App',
              'Dieselbe App auf dem iPhone, mit Käufen über den App Store. Sie kommt in den App Store, sobald es ein Apple-Konto gibt.',
            ],
            ['Bildschirmaufbau', 'Das Griffbrett füllt den Bildschirm, die Panels schweben über den Ecken.'],
            [
              'Wiedergabepanel',
              'Spielt das Geladene, geht es schrittweise durch, mischt Songs und speichert sie. Das Akkordfeld zeigt über jedem Akkord ein Griffbild. Ein ?song=-Link oder eine andere App wie Lumiere Player öffnet einen Song.',
            ],
            ['Easy- und Pro-Modus', 'Easy spielt nur die Akkorde eines Songs, damit Anfänger mitschlagen.'],
            ['Song-Links', 'Ein Menü sucht den offenen Song auf Seiten für Akkorde, Tabs, Videos und Texte.'],
            [
              'Verwaltung der Songs',
              'Der Besitzer fügt eingebaute Songs auf einer Admin-Seite hinzu und entfernt sie.',
            ],
            ['Einstellungen', 'Das Zahnrad öffnet eine Leiste, jeder Wert übersteht ein Neuladen.'],
            ['Android-Updates', 'Die APK von GitHub installiert ihr neueres Release. Play aktualisiert seinen Build.'],
            ['Werbung', 'Werbung, bis Remove ads gekauft ist. Das Telefon des Entwicklers bleibt ohne.'],
            ['Sprachen', 'Die Bildschirme folgen Telefon oder Browser, die Lernseiten gibt es in 10 Sprachen.'],
            [
              'Sound-Downloads wiederherstellen',
              'Laden Sie fehlende Sounds erneut, ohne die Seite neu zu laden. Das Schließen der Meldung unterbricht den Download nicht; Hilfetext und Links verhalten sich wie gewohnt im Browser.',
            ],
          ],
        },
      ],
    },
    tickalot: {
      tagline: 'Gemeinsam einkaufen, packen und planen – ohne Konto.',
      lede: 'Teile Listen per Link und hake in Echtzeit ab. Diktiere Einkäufe, vergleiche Coles- und Woolworths-Preise, folge der Gangreihenfolge und plane Reisen.',
      links: ['tickalot.web.app', 'App Store'],
      groups: [
        {
          features: [
            [
              'Per Link teilen',
              'Beide Handys sehen jeden Haken live. Offline gemachte Änderungen synchronisieren, sobald das Netz zurück ist.',
            ],
            [
              'Grundliste',
              'Was Sie meist kaufen. Ein paar Tipps machen daraus die Liste dieser Woche, mit Mengen und Notizen.',
            ],
            [
              'Viele Einträge tippen oder sagen',
              '„Croissants 2 Packungen à 3, Bio-Eier“ wird zu 2 Einträgen mit Mengen. Englisch und Russisch.',
            ],
            ['Bilder', 'Die App wählt ein Emoji zum Namen jedes Eintrags. Ein Tipp fügt ein Foto hinzu.'],
            [
              'Gänge im Laden',
              'Wählen Sie den Laden aus OpenStreetMap und tippen Sie einen Gang einmal ein. Die Liste folgt dann Ihrem Weg.',
            ],
            ['Geteilte Gänge', 'Gänge, die ein Käufer eintippt, erscheinen bei jedem, der denselben Laden wählt.'],
            ['Preise bei Coles und Woolworths', 'Ein Grundpreis unter jedem Eintrag, der günstigere Laden in Grün.'],
            ['Packen für eine Reise', 'Jede Reise beginnt als Kopie Ihrer üblichen Packliste.'],
            ['Sehenswertes', 'Orte aus Wikipedia, verteilt auf die Tage der Reise.'],
            ['Erledigte Listen', 'Eine fertige Liste räumt sich selbst weg, ohne Aufräumen von Hand.'],
            ['Hell und dunkel', 'Folgt dem Handy oder einer festen Wahl.'],
            ['Updates', 'Das APK bietet ein neueres Release mit Größe und einem Hinweis bei mobilen Daten an.'],
            ['Werbung', 'Ein einmaliger Kauf. Menschen in Europa sehen das Einwilligungsformular vor jeder Werbung.'],
            [
              'Tick-a-Lot Pro',
              'Ein Kauf bei Google Play schaltet Packen, Sehenswertes, die Reihenfolge im Laden und die Preise frei und blendet die Werbung aus. Vorher kostenlos: 3 Preise pro Liste, 1 Einkauf in Ladenreihenfolge und 1 Liste jeder Art.',
            ],
            ['Der Wocheneinkauf zu zweit', 'Eine Person legt die Liste an, die andere hakt sie auf dem Heimweg ab.'],
            ['Songs zum Lernen', 'Eine Liste von Gitarrensongs, die gewünschtesten zuerst.'],
            [
              'Ändern und Löschen',
              'Jedes Feld speichert sich selbst, ein Tipp hakt ab, Löschen lässt sich rückgängig machen.',
            ],
            ['Sprachen', 'Eine geteilte Liste öffnet sich in der Sprache des Telefons, das sie öffnet.'],
            ['Tick-a-Lot in der Suche', 'Ratgeber und eine Startseite führen Leute aus der Suche zur App.'],
            ['Open-Source-Lizenzen', 'Die Einstellungen listen jedes Paket der App unter seinem Lizenztext.'],
            [
              'Lange Listen',
              'Auf Android zieht ein grüner Regler am rechten Rand eine Liste mit 80 Einträgen an jede Stelle. Er blendet 1,5 Sekunden nach dem Stopp aus.',
            ],
            [
              'Änderungen speichern und Rückgängig wiederholen',
              'Eingegebene Werte bleiben bis zum erfolgreichen Speichern erhalten. Fertig und Zurück warten auf die letzten Änderungen; fehlgeschlagene Speicher- und Rückgängig-Aktionen lassen sich wiederholen.',
            ],
          ],
        },
      ],
    },
    keeppad: {
      tagline: 'Halte Gedanken fest, ohne das Handy zu entsperren.',
      lede: 'Sag unter Android „Hey Keep“ und diktiere bei ausgeschaltetem Bildschirm. Nimm über Pausen hinweg auf, ordne Notizen automatisch und teile sie oder sende sie an Memories.',
      links: ['keeppad.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Hey Keep',
              'Ein Aktivierungswort, auf das das Handy im Hintergrund hört. „Эй, Кип“ geht auch. Antworten kommen mit Maisie, weiblicher, männlicher oder der Stimme des Autors, und An meine Stimme anpassen stimmt das Weckwort auf dich ab.',
            ],
            [
              'Lange Aufnahme',
              'Eine Hey-Keep-Notiz läuft über Pausen und einen gesperrten Bildschirm weiter, bis du auf Stopp tippst. Eine Aufnahme, die Android abbricht, wird als Notiz gespeichert.',
            ],
            ['Stopp und weiter', '„Stopp“ beendet die Notiz sofort. „Hey Keep, weiter“ ergänzt die neueste Notiz.'],
            ['Aufnahme per Knopf', 'Die Wörter erscheinen auf dem Bildschirm, während Sie sprechen.'],
            ['Aufnahmen', 'Ab Android 13 und auf dem iPhone behält eine Notiz ihren Ton.'],
            [
              'Gruppen',
              'Zu erledigen, Einkauf, Ideen, Arbeit und mehr. KI auf dem Gerät wählt die Gruppe, wo das Handy sie hat.',
            ],
            [
              'Sprachen',
              'Eine Notiz nutzt eine der Sprachen oder beide. Unter Android 14 kann sie an einer Pause die Sprache wechseln.',
            ],
            [
              'Per Link teilen',
              'Die andere Person öffnet die Notiz in der App oder im Browser, und beide bearbeiten sie live.',
            ],
            ['An andere Apps senden', 'Neue Notizen gehen an Obsidian, Notion, Todoist, Google Docs oder OneNote.'],
            ['Website', 'Geteilte Notizen öffnen sich im Browser, neben den Anleitungen und Richtlinien.'],
            ['Update in der App', 'Das APK findet ein neueres Release, lädt es und öffnet den Installer.'],
            ['Hell und dunkel', 'Folgt dem Handy oder einer festen Wahl.'],
            ['Werbung', 'Ein Banner auf dem Startbildschirm, nach Zustimmung in Europa.'],
            ['Werbung entfernen', 'Ein einmaliger Kauf blendet das Banner auf jedem Telefon des Kontos aus.'],
            [
              'Laut aus dem Telefonlautsprecher',
              'Antworten und Aufnahmen spielen in voller Lautstärke über den Telefonlautsprecher. In den Einstellungen lassen sich Bluetooth oder die Telefonlautstärke einschalten.',
            ],
            [
              'Notizen über eine Person gehen an Memories',
              'Eine Notiz, die mit dem Namen einer Person aus Memories beginnt, landet in ihrem Tagebuch auf dem NAS zu Hause.',
            ],
            [
              'KeepPad Pro',
              'Kostenlos gibt es 3 Links und 1 verbundene App deiner Wahl. Ein einmaliger Kauf hebt beide Grenzen auf, öffnet das Senden an Memories und entfernt die Werbung.',
            ],
            [
              'Schnelles Scrollen',
              'Auf Android zieht ein Finger den Scrollregler der Notizliste an jede Stelle, bis zur letzten Notiz.',
            ],
            [
              'Notizen im Telefon-Backup',
              'Das Android-Backup in Google Drive sichert Notizen, Gruppen und Einstellungen, sodass ein neues Telefon sie zurückbekommt. Aufnahmen bleiben draußen.',
            ],
            [
              'Absturzberichte',
              'Ein Absturz unter Android schickt seinen Trace an Firebase Crashlytics, ohne Notiztext oder Aufnahme.',
            ],
          ],
        },
      ],
    },
    servohop: {
      tagline: 'Günstig tanken und E-Auto-Ladestationen in ganz Australien finden.',
      lede: 'Vergleiche offizielle Kraftstoffpreise auf einer Karte, prüfe den Preisverlauf, setze Preisalarme und finde Ladestationen in deiner Nähe. Kostenlos ohne Konto.',
      links: ['servohop.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Preise auf der Karte',
              'Grüne Pins für das günstigste Drittel, gelbe für die Mitte und rote für das teuerste. Vom günstigsten Preis rollen bunte Wellen aus wie bei einem Erdbeben. Ein Preis, den ein Feed nicht mehr schickt, verschwindet nach 3 Tagen von der Karte.',
            ],
            [
              'Dein Standort auf der Karte',
              'Ein blauer Punkt markiert dich, mit einem Pfeil, der sich mit dem Kompass dreht.',
            ],
            [
              'Tankstellenliste',
              'Die Tankstellen im Bild, günstigste zuerst, mit Marke, Vorort und Zeit der letzten Preisänderung. Sie zeigt, wenn die Preise eines Bundesstaats verspätet sind. Ohne Verbindung bleiben das letzte Gebiet und seine Preise, mit Erneut versuchen.',
            ],
            [
              'Preisverlauf',
              'Der Tagesdurchschnitt über einem Band vom Tief bis zum Hoch, für 30, 90 oder 365 Tage. Das Jahr öffnet sich für 3 Tankstellen kostenlos.',
            ],
            [
              'Preisalarm',
              'Speichern Sie eine Tankstelle und einen Kraftstoff mit Ihrem Preis. Das Handy meldet, wenn der Preis darunter fällt oder auf den tiefsten Stand in 30 Tagen. Ein Alarm ist kostenlos.',
            ],
            [
              'Meldungen von Fahrern',
              'Wo kein staatlicher Datenstrom existiert, melden Fahrer den Preis von der Anzeigetafel.',
            ],
            [
              'Ladesäulen',
              'Netz, Stecker und Höchstleistung. Fahrer melden den Preis pro kWh, und die App speichert seinen Verlauf.',
            ],
            [
              'Suchseiten',
              'Eine Seite für jeden Bundesstaat, jeden Vorort und jede Tankstelle, mit strukturierten Daten und einer Sitemap.',
            ],
            [
              'Texte und Ratgeber',
              'Die Startseite erklärt die Karte in Worten, und Ratgeber erklären Spritpreise, das Schema jedes Bundesstaats, die Sorten und das Laden von E-Autos.',
            ],
            [
              'Selbst-Update',
              'Das APK prüft GitHub beim Start und bei jeder Rückkehr und zeigt den Download in der Kopfzeile.',
            ],
            [
              'Werbung entfernen',
              'Ein einmaliger Kauf bei Google Play, der auf einem neuen Handy wiederhergestellt wird.',
            ],
            [
              'ServoHop Pro',
              'Ein Kauf blendet die Werbung aus und öffnet das Diagramm über 365 Tage, Hey Servo und einen Preisalarm für jede Tankstelle. Jede Funktion läuft zuerst kostenlos bis zu einer Grenze.',
            ],
            [
              'Gebietssuche',
              'Einen Vorort oder eine Postleitzahl suchen, und die Karte fliegt dorthin. Jede Zeile zeigt die Entfernung, sortiert nach Preis, Entfernung oder Leistung.',
            ],
            [
              'Hey Servo',
              'Sagen Sie „Hey Servo, go to the nearest charger“, und Google Maps startet die Navigation. 7 Tage kostenlos, danach Teil von Pro. Nur Android.',
            ],
            ['Kraftstoffpanel', 'Benzin, Diesel, Gas oder Ladesäulen wählen, langsames AC oder schnelles DC.'],
            ['Werbung', 'Ein Banner unter der Liste: AdMob in der App, AdSense auf der Seite.'],
            [
              'App Store',
              'Die App für iPhone und iPad kommt über den App Store, nur in Australien, da die Preise aus den Daten der australischen Bundesstaaten stammen. Den Eintrag gibt es in 9 Sprachen.',
            ],
            ['Sprachen', 'Die Bildschirme gibt es in 9 Sprachen, sie folgen dem Telefon oder Browser.'],
            [
              'Links öffnen die App',
              'Ein Link von servohop.com zu einer Tankstelle, einem Vorort, einem Bundesstaat oder der Startseite öffnet die Android-App auf diesem Bildschirm.',
            ],
            [
              'Open-Source-Lizenzen',
              'Die Einstellungen listen jedes Open-Source-Paket der App mit seiner Lizenz. Ein Tippen öffnet seine npm-Seite.',
            ],
          ],
        },
      ],
    },
    songcatcher: {
      tagline: 'Hörst du einen guten Song? Sag „Shazam“, ohne das Handy anzufassen.',
      lede: 'Erkenne Musik auf Android auch bei gesperrtem Bildschirm und füge sie automatisch Spotify-Lieblingssongs und Lumiere hinzu. Finde Texte und Tabs in Guitar Upscale.',
      links: [],
      groups: [
        {
          title: 'Einen Song fangen',
          features: [
            [
              'Wecken per Stimme',
              'Sagen Sie bei gesperrtem Handy in der Tasche „Shazam“, und ein Piepton antwortet. Ein großer Knopf auf dem Bildschirm leuchtet beim Warten, füllt beim Zuhören einen Ring und dreht sich beim Speichern.',
            ],
            [
              'Songerkennung',
              'Das Handy berechnet den Audio Fingerabdruck von Shazam selbst und fragt Shazam nach 3 Sekunden Musik, dann bei 6, 9 und 12. Nur der Fingerabdruck verlässt das Handy. Ein Build mit Apples ShazamKit und einem Entwicklertoken fragt stattdessen den offiziellen ShazamKit-Katalog. Das ist der legale Weg zu einer kostenpflichtigen Version bei Google Play.',
            ],
            [
              'Lieblingssongs in Spotify und Lumiere',
              'Jeder Song landet in den Lieblingssongs von Spotify und Lumiere, markiert mit Von SongCatcher.',
            ],
            [
              'Antwort per Stimme',
              'Eine Stimme nennt den gespeicherten Song oder sagt, dass keiner gefunden wurde, während die Musik leiser wird. Ein russischer, japanischer, koreanischer oder chinesischer Titel klingt in dieser Sprache.',
            ],
            [
              'Fangen ohne Netz',
              'Ohne Internet wartet der Fingerabdruck auf dem Handy und geht später raus, bis zu einer Woche lang.',
            ],
            [
              'Gefangene Songs',
              'Der letzte Song steht auf einer Karte mit Cover, Album und Jahr. Frühere, bis zu 50, folgen in einer Liste. Ein Knopf speichert die Songs, die auf Spotify warten, ohne neue Aufnahme.',
            ],
            [
              'Songtexte',
              'Ein Tipp auf einen Song öffnet seinen Text von LRCLIB, nach dem ersten Laden auf dem Handy gespeichert.',
            ],
            [
              'Tabs in Guitar Upscale suchen',
              'Mit Guitar Upscale auf dem Handy öffnet ein Gitarrenknopf auf der Songkarte die Tabs des Songs, wie in Lumiere.',
            ],
            ['Sprachen', 'Bildschirme und Stimme in 9 Sprachen, nach der Sprache des Handys.'],
          ],
        },
        {
          title: 'Geteilt mit den anderen Apps',
          features: [
            [
              'Geteiltes Mikrofon',
              'keepPad, Lumiere, SongCatcher, SpotTheCam und ServoHop hören ihre Weckwörter gleichzeitig. Eine App hält das Mikrofon und reicht jedes Wecken an seine App weiter.',
            ],
            [
              'Weckwort Engine',
              'Eine Engine hört jedes Weckwort: ein kleines Modell pro Phrase, auf die Stimme des Besitzers abgestimmt, und ein Keyword Spotter für Phrasen ohne Modell.',
            ],
          ],
        },
      ],
    },
    consdr: {
      tagline: 'Was kostet dein Auto weniger: Novated Lease, Kredit oder Barzahlung?',
      lede: 'Vergleiche Gesamtkosten in Australien inklusive Steuern, FBT, Betriebskosten und entgangener Zinsen. Prüfe Laufzeiten und teile die nachvollziehbare Berechnung mit Quellen.',
      links: ['consdr.com'],
      groups: [
        {
          features: [
            [
              'Drei Wege nebeneinander',
              'Vergleichen Sie die Gesamtkosten jeder Option über dieselbe Laufzeit. Ungültige Felder halten die Ergebnisse an; wählen Sie ein genanntes Feld, um es zu öffnen und zu korrigieren.',
            ],
            [
              'Wohin das Geld geht',
              'Jede Summe teilt sich in Auto, Finanzierung, laufende Kosten, Steuer und entgangene Zinsen.',
            ],
            ['Leasing- und Kreditwerte', 'Zins, Schlussrate, Gebühren, Sprit über das Leasing und die FBT-Befreiung.'],
            [
              'FBT nach Autotyp',
              'Die Regel für ein Elektroauto, einen Plug-in-Hybrid oder einen Benziner, nach Startdatum und Preis.',
            ],
            [
              'Stempelsteuer nach Bundesstaat',
              'Alle 8 Bundesstaaten und Territorien, aus Preis, Autotyp und Startdatum.',
            ],
            [
              'Zinsen auf dem Konto',
              'Das Geld wächst jeden Monat auf einem Offset-Konto zur Hypothek oder einem Sparkonto, damit der Vergleich fair bleibt.',
            ],
            ['Kredit fürs Eigenheim', 'Wie viel weniger eine Bank leiht, solange das Auto abbezahlt wird.'],
            ['Rechenweg und Quellen', 'Jeder Schritt der Summe, mit einer Quelle für jede feste Zahl.'],
            ['Häufige Fragen', 'Antworten zu Leasing, der E-Auto-Befreiung, Schlussraten und Immobilienkrediten.'],
            [
              'Ratgeber',
              'Einfache Seiten zu Novated Lease, FBT, Schlussraten und Stempelsteuer, mit Zahlen nach denselben Regeln.',
            ],
            ['Gespeicherte Eingaben', 'Ein Neuladen behält Ihre Felder. „Zurücksetzen“ leert sie.'],
            ['Offline', 'Der Rechner öffnet sich nach dem ersten Besuch ohne Netz.'],
            ['Farbschema', 'Auto, Hell oder Dunkel.'],
            ['Werbung entfernen', 'Ein einmaliger Kauf in der Android-App.'],
            [
              'Welche Leasingdauer am wenigsten kostet',
              'Dasselbe Auto über 1 bis 5 Jahre, die günstigste Dauer markiert.',
            ],
            [
              'Wenn Sie kündigen',
              'Ein Kündigungsdatum zeigt die Ablösesumme und vier Wege aus dem Leasing, jeweils mit Geld aus eigener Tasche und dem Verlust.',
            ],
            ['Sprache', 'Der Rechner in 9 Sprachen, Beträge in australischen Dollar.'],
            ['Werbung', 'AdSense-Blöcke auf der Seite und ein AdMob-Banner in der Android-App.'],
            [
              'Keine Werbung auf dem Entwicklertelefon',
              'Jeder Build blendet das Banner auf einem Telefon mit Entwicklerschlüssel aus.',
            ],
            [
              'iPhone App',
              'Rechner, Ratgeber und Seiten als iPhone App, offline ab dem ersten Start. Sie wartet auf den App Store.',
            ],
            [
              'Werbung auf dem iPhone entfernen',
              'Eine Zahlung im App Store blendet das Banner aus. „Kauf wiederherstellen“ holt den Kauf auf ein neues iPhone.',
            ],
            [
              'Ergebnis teilen',
              'Prüfen Sie Ergebnis und Link vor dem Kopieren oder Teilen. Optional können die Berechnungsannahmen aufgenommen werden; private Beträge bleiben aus der URL. Bei Kopierfehlern lässt sich der Text manuell auswählen.',
            ],
          ],
        },
      ],
    },
    games: {
      tagline: 'Partyspiele für Freunde und Familie ohne Anmeldung.',
      lede: 'Teile einen Raumlink und zeichne, rate oder gib Hinweise auf Handy und im Browser. Ein Kindermodus ist dabei. Baue in Kinetic Studio gemeinsam Kettenreaktionen.',
      links: ['Alle Spiele', 'Zeichnung raten', 'Zeichen-Stille-Post', 'Hinweis-Duell', 'Kinetic Studio'],
      groups: [
        {
          features: [
            ['Räume per Link', 'Ein Link bringt 2 bis 12 Freunde in denselben Raum.'],
            [
              'Kindermodus',
              'Auch ein Kind, das nicht lesen kann, spielt mit: ein Tier antippen zum Beitreten, ein Bild antippen zum Raten, jedes Wort vorgelesen hören.',
            ],
            ['Zeichnung raten', 'Zeichne ein Wort, rate die Zeichnungen der anderen, sammle Punkte.'],
            [
              'Zeichen-Stille-Post',
              'Ein Satz wird zu Zeichnungen und zurück, und das Album zeigt, wie er sich verändert hat.',
            ],
            ['Hinweis-Duell', 'Ein Wortspiel in Teams, bei dem jeder Hinweis offen liegt und Klauen sich lohnt.'],
            [
              'Zeichenwerkzeuge',
              'Stift, Radierer, Füllen, Linie, Rechteck, Kreis, 20 Farben, 4 Größen und Rückgängig, mit großen Farben für kleine Finger.',
            ],
            ['Sprachen', 'Die Seiten und die Räume gibt es auf Englisch und Russisch.'],
            [
              'Werbung',
              'Die Spiele bleiben gratis, mit einem Banner auf den Seiten, in der Lobby und bei den Ergebnissen.',
            ],
            ['Apps für Android und iOS', 'Dieselben Spiele als installierte App.'],
            [
              'Party-Look',
              'Partyglühen bei Nacht oder Bonbonpastell im hellen Modus, mit einer Farbe für jedes Spiel.',
            ],
            [
              'Kinetic: Auswahl beim ersten Start',
              'Starten Sie mit Übungen, Kampagne, einer leeren Werkstatt oder einem bearbeitbaren Beispiel. Hilfe öffnet die Auswahl erneut; Projekt- und Einladungslinks öffnen direkt.',
            ],
            [
              'Kinetic: Tonmischer',
              'Stellen Sie Gesamtlautstärke, Effekte und Musik separat ein, mit leiser Vorschau und erneutem Versuch bei Fehlern. Der Ton beginnt stumm, wartet auf eine Geste und bleibt lokal.',
            ],
            [
              'Kinetic: Reibkupplungen',
              'Leichte und schwere passive Kupplungen begrenzen das Drehmoment eines Riemens. Bei Überlast rutschen sie; nach dem Auskuppeln läuft die Abtriebsseite aus. In freien Werkstätten ist das Limit einstellbar.',
            ],
          ],
        },
      ],
    },
    langflip: {
      tagline: 'Nie wieder Wörter wegen des falschen Tastaturlayouts neu tippen.',
      lede: 'Korrigiere englische und russische Wörter automatisch und wechsle das Layout. Mache Korrekturen rückgängig, schließe Apps und Felder aus – offline.',
      links: ['Herunterladen'],
      groups: [
        {
          features: [
            [
              'Korrektur beim Tippen',
              'Ab dem 4. Buchstaben wird ein Wort, das nur im anderen Layout Sinn ergibt, darin neu getippt.',
            ],
            [
              'Kurze Wörter',
              'Wörter unter 4 Buchstaben ändern sich bei Leertaste, Enter oder Tab, nur wenn das andere Layout ein echtes Wort ergibt.',
            ],
            ['Ziffern bleiben', 'ьз3 wird zu mp3.'],
            ['Korrektur zurücknehmen', 'Pause direkt nach einer Korrektur holt das Wort zurück und merkt es sich.'],
            ['Von Hand umwandeln', 'Shift+Pause wandelt das letzte Wort ins andere Layout um.'],
            [
              'Apps und Felder auslassen',
              'Passwortfelder, Admin-Fenster und jede App aus den Einstellungen bleiben unberührt.',
            ],
            [
              'Layout am Symbol',
              'Der Infobereich zeigt EN oder RU für das Fenster im Vordergrund, auf dem Symbol und im Tooltip.',
            ],
            ['Pause per Klick', 'Ein Klick auf das Symbol schaltet die Korrektur aus, und das Symbol wird grau.'],
            [
              'Wechsel per Doppelklick',
              'Ein Doppelklick auf das Symbol wechselt das Layout des Fensters im Vordergrund.',
            ],
            ['Start bei der Anmeldung', 'Schaltet sich beim ersten Start ein, mit einem Schalter im Menü des Symbols.'],
            ['Einstellungsdatei', 'Ausgenommene Apps und Wörter, die bleiben, in einer TOML-Datei.'],
            ['Ein Wort fortsetzen', 'Angehängte Buchstaben zählen als Rest des Wortes, in seiner Sprache.'],
            [
              'Das App-Symbol',
              'Ein dunkelblaues А und Я auf Hologrammfolie, an der exe, den Verknüpfungen und in den Einstellungen.',
            ],
            [
              'Installation unter Windows',
              'Ein Doppelklick auf Langflip.cmd baut und installiert es für den Benutzer.',
            ],
            ['Tray-Menü', 'Ein Rechtsklick auf das Symbol öffnet das Menü.'],
            ['Entscheidungsprotokoll', 'Eine Logdatei zeigt, was Langflip für jedes Wort entschied und warum.'],
            [
              'Update von GitHub',
              'Sucht einmal am Tag nach einer neuen Version und aktualisiert sich nach einem Klick.',
            ],
            ['Willkommen beim ersten Start', 'Ein Dialog nennt die Tasten und zeigt, wo das Symbol sitzt.'],
          ],
        },
      ],
    },
    'media-organizer': {
      tagline: 'Bringe Ordnung in jahrelang gesammelte Fotos und Videos.',
      lede: 'Sortiere nach Aufnahmedatum und Ort, auch offline. Prüfe geplante Verschiebungen, mache sie rückgängig und nutze die Ordnerstruktur von Memories.',
      links: ['Installieren'],
      groups: [
        {
          features: [
            ['Scannen', 'Listet jede Datei des gewählten Ordners, während sie ihn durchgeht.'],
            ['Aufnahmedaten', 'Ein mitgeliefertes ExifTool liest Datum, Kamera und GPS jedes Fotos und Videos.'],
            ['Orte offline', 'GPS wird ohne Netz zu einem Ortsordner.'],
            ['Erst planen', 'Die App zeigt den neuen Ordner und Namen jeder Datei, bevor eine Datei sich bewegt.'],
            ['Verschieben', 'Bestätigte Dateien werden verschoben, mit Pause, Fortsetzen und Aufräumen.'],
            [
              'Verlauf, Rückgängig und Wiederholen',
              'Jeder Lauf kommt ins Protokoll und lässt sich in beide Richtungen abspielen.',
            ],
            ['Einstellungen', 'Zielordner, nur umbenennen, nach Ort gruppieren und der Heimatort.'],
            ['Dateitabelle', 'Zeilen mit Status, Filter, eine Ortskarte und eine Statusleiste.'],
            [
              'Selbst-Update',
              'Prüft beim Start und bei der Rückkehr, zeigt den Download und fragt dann nach einem Neustart.',
            ],
            [
              'Installation mit einem Befehl',
              'Eine PowerShell-Zeile installiert das neueste Release, ohne Adminrechte.',
            ],
          ],
        },
      ],
    },
    'agent-skills': {
      tagline: 'Skills, mit denen ein Coding-Agent wie ein Studio arbeitet.',
      lede: 'Skills für Coding-Agenten: schreiben wie ein Mensch, in einer Spezifikation planen, ein Ticket umsetzen, einen Pull Request öffnen und auf sein Review antworten. Andere Skills prüfen eine ganze App oder bringen eine Seite mit Suche, Werbung und Google Play an den Start.',
      links: [],
      groups: [
        {
          features: [
            ['Schreibstil', 'Einfacher, kurzer Text in jeder Antwort, jedem Commit und jedem Dokument, ohne KI-Ton.'],
            ['Code-Review', 'Ein Review nach Checkliste, jeder Befund am Code geprüft.'],
            [
              'Review-Blickwinkel',
              'Ein Subagent pro Blickwinkel, etwa Sicherheit oder Leistung. Nur belegte Funde kommen zurück.',
            ],
            ['Pull Requests', 'Kurze PR-Texte mit Ablaufdiagrammen und ein Commit pro Review-Thread.'],
            ['Review-Kommentare', 'Jeder Review-Thread bekommt einen Commit und eine Antwort mit dessen SHA.'],
            [
              'Vom Ticket zum Merge',
              'Liest ein Ticket, baut es in einem eigenen Worktree, öffnet den PR und verschiebt das Ticket.',
            ],
            [
              'App-Audit',
              'Parallele Prüfer je Blickwinkel, etwa Sicherheit und Leistung. Die sicheren Befunde werden behoben.',
            ],
            ['Spezifikation zuerst', 'Jede Funktion beginnt als Spezifikation im Repo, und die Arbeit folgt ihr.'],
            ['One-Pager', 'Erst der ganze Text, dann oben eine Zusammenfassung auf einem Bildschirm.'],
            ['Befehle über mise', 'Jeder Befehl läuft über mise, mit den Versionen, die das Repo festlegt.'],
            ['Übersetzungen', 'Jeder Text erscheint in jeder Sprache der App, in derselben Änderung.'],
            ['Worktrees', 'Jede Änderung bekommt einen eigenen Checkout, der nach dem Merge weggeräumt wird.'],
            ['Schnelles JavaScript', 'Weniger Roundtrips und ein kleineres Bundle, mit Regel und Kosten jedes Funds.'],
            ['Architektur', 'Die kleinste geschichtete Form für die App, deren Regeln CI durchsetzt.'],
            ['Monorepos', 'Apps und Pakete in einem Repo, mit festgelegten Werkzeugen und einem API-Schema.'],
            [
              'Verlauf zurücksetzen',
              'Fasst den Verlauf zu einem neuen ersten Commit zusammen und behält ein Bundle als Sicherung.',
            ],
            ['Repo neu schreiben', 'Neue Namen, Ordner und Doku, bei gleichem Verhalten.'],
            [
              'Hilfe auf einer Website',
              'Öffnet jede Seite in Ihrem Chrome, füllt die bekannten Felder aus und hält bei Anmeldung oder Zahlung an.',
            ],
            [
              'Hängende Läufe',
              'Findet das Werkzeug, das einen Port oder eine Datei sperrt, beendet es und wiederholt den Schritt.',
            ],
            ['Sucheinrichtung', 'Search Console, Bing, eine Sitemap und Analytics für eine Website.'],
            ['Werbung', 'AdSense und AdMob, mit Testanzeigen in Debug-Builds und der Einwilligungsabfrage.'],
            ['Google-Play-Release', 'Ein signiertes Bundle mit neuem Versionscode, ausgerollt in den internen Test.'],
            ['Start in einem Durchgang', 'Sucheinrichtung, Werbung und Google-Play-Release, in dieser Reihenfolge.'],
            ['Marketing', 'Erste Nutzer aus einem Budget: die Botschaft, ein Startkalender und die Beiträge.'],
            ['Updates in der App', 'Selbst-Update für Apps außerhalb des Stores, im Play-Build weggelassen.'],
            ['Namen und Domains', 'Prüft einen Namen gegen Domains, das Unternehmensregister und Marken.'],
            ['Rechtliche Risiken', 'Prüft Lizenzen, Daten-SDKs und Store-Richtlinien und behebt die sicheren Funde.'],
            ['App-Symbole', '10 Symbole in passenden Stilen, eine Auswahl im Chat, dann jede Größe.'],
            ['Demo-Screenshots', 'Demodaten, Screenshots und kurze Videos für das README.'],
            [
              'Store-Medien',
              'Dieselben Screenshots, Videos und Symbole bei Google Play, auf der Website und in den Installern.',
            ],
            [
              'End-to-End-Durchgang eines Releases',
              'Installiert das neueste Release, geht jeden Hauptablauf durch und meldet pro Ablauf.',
            ],
            ['Stimmen', 'Spielt jede Text-to-Speech-Stimme ab, damit eine Person eine wählt.'],
            [
              'Reddit-Kommentare',
              'Findet Threads, auf die das Repo antworten kann, entwirft eine Antwort und tippt sie in Chrome. Der Mensch drückt auf Kommentieren.',
            ],
            [
              'Stimme am Ende einer Runde',
              'Ein kurzer gesprochener Satz sagt, ob der Agent fertig ist, wartet oder fragt.',
            ],
            ['Installation', 'Ein Klon, in jeden Agenten des Rechners verlinkt. Eine Änderung erreicht alle.'],
            [
              'Agent-Hooks',
              'Die Uhrzeit in jeder Eingabe, Sperren für den eingebauten Browser und das Archivieren, die MCP-Server in Codex und Kimi.',
            ],
            ['Releases', 'Jeder Push auf main, der die Prüfungen besteht, wird ein datiertes Release mit Notizen.'],
            [
              'Fortschrittsbalken',
              'Ein langer Claude-Code-Zug zeigt jede Minute Textbalken für das Skript, den Schritt und die ganze Aufgabe, mit den restlichen Minuten.',
            ],
            [
              'Feature-Warteschlange',
              'Jede Sitzung belegt die Dateien, die sie bearbeitet. Sitzungen mit überlappenden Dateien warten, der Rest pusht direkt nach main.',
            ],
            [
              'Arbeits- und Coderegeln',
              'Jede Sitzung plant, liefert und berichtet gleich: zuerst eine Spezifikation, ein sofort gemergter PR und ein Skript für die Schritte, die einem Menschen bleiben.',
            ],
            [
              'Kontextsuche',
              'Quellenkarte und Skill-Katalog helfen Agenten, nur die Regeln ihres Repos zu laden. Cloud-Chats brauchen Zugriff auf die Quellen.',
            ],
          ],
        },
      ],
    },
    'local-ci': {
      tagline: 'Ein Skript richtet einen Entwicklerrechner ein und macht ihn zum CI-Runner.',
      lede: 'local-ci gibt einem Mac oder Windows-PC dieselben Entwicklerwerkzeuge und registriert ihn dann als selbst gehosteten GitHub-Actions-Runner. CI für private Repos baut dann kostenlos auf diesem Rechner.',
      links: [],
      groups: [
        {
          features: [
            ['Mac-Einrichtung', 'Homebrew-Werkzeuge, mise, Shell und Git-Konfiguration in einem Lauf.'],
            ['Windows-Einrichtung', 'Dieselben Werkzeuge über winget. Ein zweiter Lauf überspringt, was schon da ist.'],
            ['Selbst gehosteter Runner', 'Der Rechner baut CI-Jobs für die Repos der Organisation.'],
            ['Startknopf', 'Ein Doppelklick startet die neueste Version der CI.'],
            [
              'CI-Statusseite',
              'Eine lokale Seite zeigt Runner und Jobs auf einen Blick, mit einem Fortschrittsbalken pro Release und dem Grund jedes Abbruchs.',
            ],
            [
              'Build-Abbruch',
              'Der Seitenserver stoppt einen ersetzten Lauf und ein Release, dessen Checks fehlschlugen. Das Log nennt jeden Grund.',
            ],
            [
              'Zuerst Cloud-Runner',
              'Jobs bauen auf kostenlosen Cloud-Runnern, solange die Minuten reichen, dann auf diesem PC.',
            ],
            [
              'Releases',
              'Ein App-Release auf CI starten, Android-APKs aus dem neuesten main bauen und auf ein verbundenes Telefon installieren. Install Dev schaltet dazu die Entwicklereinstellungen frei. Eine Bereinigung löscht nach Bestätigung alte Actions-Artefakte und APK-Releases.',
            ],
            ['Aktualisiert sich selbst', 'Der PC installiert jedes Release wenige Minuten nach dem Merge.'],
            [
              'Websites',
              'Deploy site startet den Deploy-Workflow jedes Repos der Organisation mit Website, auf main. Die Seite findet den Workflow selbst.',
            ],
            [
              'CI-Trends',
              'Diagramme der Läufe pro Tag nach Ergebnis, der Build-Zeit, der Wartezeit auf einen Runner und der Schritte, die am häufigsten scheitern. Kostenlos, aus der GitHub-API.',
            ],
          ],
        },
      ],
    },
    'alina-photo': {
      tagline: 'Portfolio und Buchung für eine Familienfotografin in Sydney.',
      lede: 'Eine Website für Alina, Fotografin für Familien und Schwangerschaft. Kunden sehen ihre Galerien, buchen ein Shooting vor Ort zu einer freien Zeit und bekommen ihre Fotos über einen privaten Link.',
      links: [],
      groups: [
        {
          features: [
            ['Portfolio', 'Galerien nach Shooting-Art mit Vollbildansicht und Wischen.'],
            ['Buchung', 'Shooting, Tag und freie Zeit wählen. Zeiten zur goldenen Stunde tragen eine Sonne.'],
            ['Fragen', 'Ein kurzes Formular für alle, die noch nicht buchen wollen, mit Antwort per E-Mail.'],
            [
              'Verwaltung',
              'Anmeldung per E-Mail-Link, Fotos hochladen und bearbeiten, Buchungen bestätigen, Zeiten und Pakete.',
            ],
            [
              'Kalenderabgleich',
              'Belegte Zeiten im Google Kalender sperren Buchungen, und ein Feed zeigt jede Buchung.',
            ],
            [
              'Schriften',
              'Alina wählt die Schriften für Überschriften, Text und Beschriftungen aus 10 freien Schriften oder lädt eigene hoch.',
            ],
            [
              'Kundengalerien',
              'Ein privater Link mit kleinen Vorschauen des ganzen Shootings unter Wasserzeichen. Der Kunde wählt Fotos zum Behalten und zum Retuschieren, sieht den offenen Betrag und lädt die gekauften Dateien herunter, sobald Alina „Bezahlt“ anhakt. Alina retuschiert ein gewähltes Foto mit Auto und Reglern.',
            ],
            [
              'Bewertungen',
              'Kunden schreiben eine Bewertung mit Sternen, und nur die von Alina freigegebenen erscheinen auf der Seite.',
            ],
            [
              'Suche',
              'Jede Seite hat Titel, Beschreibung und Fotokarte für Suche und Linkvorschau. Eine eigene Seite gilt dem Sutherland Shire.',
            ],
          ],
        },
      ],
    },
    aspirationstyle: {
      tagline: 'Portfolio- und Auftragsseite für eine Innenarchitektin.',
      lede: 'Die Seite von Maria Shilova, Innenarchitektin. Besucher sehen ihre Interieurs und bestellen ein Design, und Maria pflegt die Galerien und zeichnet Interieurs mit KI in ihrem eigenen Admin-Bereich.',
      links: ['aspirationstyle.ru'],
      groups: [
        {
          features: [
            ['Portfolio', 'Galerien mit Interieurs, Objekten, Materialien und Dekor, mit Filter und Vollbildansicht.'],
            [
              'Design bestellen',
              'Ein Formular auf der Startseite, in jeder Galerie und unter Kontakt schickt die Anfrage per E-Mail an Maria.',
            ],
            ['Admin', 'Maria meldet sich mit einem Code aus einer E-Mail an und fügt Galerien, Fotos und Texte hinzu.'],
            [
              'Schriften',
              'Sie wählt die Schrift für Überschriften und Text aus 10 freien Schriften mit Kyrillisch oder lädt eine eigene hoch.',
            ],
            [
              'KI-Generator',
              'Zeichnet ein Interieur aus einer Anfrage auf Russisch, einem Stil und einem Foto des Raums.',
            ],
            [
              'Suche',
              'Yandex und Google lesen Titel, Beschreibung, Teilen-Foto und strukturierte Daten jeder Seite. Die Sitemap listet die Seiten.',
            ],
          ],
        },
      ],
    },
    medpoisk: {
      tagline: 'Preise für medizinisches Verbrauchsmaterial in Moskauer Apotheken und Marktplätzen.',
      lede: 'Eine Android-App für den Einkäufer einer zugelassenen medizinischen Einrichtung in Moskau. Eine Suche prüft Apotheken und Marktplätze direkt vom Telefon, ohne Server. Sie zeigt nur Apotheken in den Bezirken, die der Einkäufer wählt.',
      links: [],
      groups: [
        {
          features: [
            [
              'Preissuche',
              'Eine Suche fragt АптекаМос, Мегаптека, ДеалМед, IMSSTORE, Wildberries und Ozon zugleich, mit einer Statuszeile je Quelle. Die Preise kommen in eine Liste, die günstigsten zuerst. Ein Tippen öffnet das Angebot in der App.',
            ],
            [
              'Moskauer Bezirke',
              'Chips für die 12 Bezirke und Подмосковье behalten die Apotheken der gewählten Bezirke. Die Metrostation gibt jeder Apotheke ihren Bezirk. Marktplätze bleiben mit dem Hinweis Lieferung in der Liste.',
            ],
            [
              'Karte und Kaufort',
              'Gib einen Bezirk oder eine Station ein, etwa Жулебино, oder tippe auf In meiner Nähe. Jede Apotheke zeigt ihre Entfernung, Nächste sortiert danach, und eine Karte zeigt den niedrigsten Preis je Station und die Lager der Großhändler.',
            ],
            [
              'Großhandelspreise',
              'ДеалМед, IMSSTORE und die tägliche Arzneimittelliste von Крона kommen mit dem Zeichen «опт» und ihrem Bestand in die Suche. Eine Menge ergibt die Summe jedes Angebots.',
            ],
            [
              'Prüfungen der Seiten',
              'Eine Seite, die nach einem Robotertest fragt, zeigt ihre Seite in einem Fenster. Hat der Einkäufer ihn bestanden, läuft die Suche wieder unsichtbar.',
            ],
            [
              'Einkaufsliste',
              'Ein Stern speichert den Artikel. Alle prüfen sucht jeden gespeicherten Artikel der Reihe nach, mit dem Fortschritt auf dem Bildschirm. Es behält den günstigsten Preis in den gewählten Bezirken.',
            ],
            [
              'Großhändler',
              'Die Großhandelsportale von Протек, Катрен, Пульс und Фармкомплект öffnen sich in der App und behalten die Anmeldung.',
            ],
            [
              'Sprachen und Updates',
              'Die App folgt der Sprache des Telefons, und in den Einstellungen stehen 9 zur Wahl. Bei jedem Start sucht sie eine neuere APK und bietet die Installation an.',
            ],
          ],
        },
      ],
    },
    'app-updater': {
      tagline: 'Installierte Workbench Soft Apps prüfen und aktualisieren.',
      lede: 'Eine Android-App zeigt installierte und neueste Versionen, lässt den Aktualisierungssatz prüfen und installiert bestätigte Updates über Shizuku.',
      links: [],
      groups: [
        {
          features: [
            [
              'App-Filter',
              'Nach Namen oder Paket-ID filtern und einen Vorschlag wählen. Leeren zeigt die ganze Liste. Der Aktualisierungssatz umfasst auch ausgeblendete installierte Apps.',
            ],
            [
              'Installierte Apps aktualisieren',
              'Prüfen Sie installierte Apps, Zielversionen und Downloadgrößen vor dem Start über Shizuku. Fehlende Apps bleiben außen vor; geänderte Releases erfordern eine erneute Prüfung.',
            ],
            [
              'Selbst aktualisieren',
              'WBS Updater bringt seine eigenen Releases heraus, installiert sich am Ende eines Laufs, und das Handy öffnet es mit der neuen Version.',
            ],
            [
              'Eine App aktualisieren',
              'Ein Aktualisieren-Knopf auf jeder Karte bringt nur diese App auf ihr neuestes Release. Eine fehlgeschlagene Karte behält den Knopf für einen neuen Versuch.',
            ],
            [
              'Fehlende App installieren',
              'Eine veröffentlichte App, die noch nicht auf dem Telefon ist, installiert sich von ihrer Karte.',
            ],
            [
              'App-Liste',
              'Eine Karte pro veröffentlichter APK, abgeglichen mit den installierten Apps, Updates zuerst. Ein Studioprojekt ohne APK bekommt einen Öffnen-Link.',
            ],
            ['Gespeicherte Liste offline', 'Die letzte Release-Liste erscheint, wenn GitHub nicht erreichbar ist.'],
            [
              'Shizuku einrichten',
              'Öffnet Google Play oder Shizuku für jeden fehlenden Schritt und startet dann das Update.',
            ],
            ['Release-Notizen', 'Jede Karte zeigt die Release-Notizen oder die Commits seit dem letzten Release.'],
          ],
        },
      ],
    },
    ci: {
      tagline: 'Gemeinsame GitHub-Actions-Schritte für jedes Repo.',
      lede: 'Eine Korrektur hier erreicht jedes Repo bei seinem nächsten Lauf.',
      links: [],
      groups: [
        {
          features: [
            [
              'Setup-Schritt',
              'Installiert die Werkzeuge, die ein Repo in mise festlegt, dann seine Pakete aus der Lockdatei.',
            ],
            ['Dependabot-Details', 'Speichert die Update-Art jedes Dependabot-PRs für den Merge-Job.'],
            [
              'Auto-Merge',
              'Führt einen Dependabot-PR gleich beim Öffnen zusammen, die Prüfungen laufen auf main. Ein Major-Update wartet auf einen Menschen.',
            ],
            ['Releases', 'Jeder Push auf main, der die Prüfungen besteht, wird ein datiertes Release mit Notizen.'],
            [
              'iOS-Check und Simulator-Build',
              'Listet jeden reinen Android-Teil einer App ohne iOS-Plan und baut die App für den iPhone-Simulator, mit Screenshots der Testabläufe.',
            ],
            [
              'Affected-Schritt',
              'Prüfungen und Release eines Produkts laufen nur, wenn sich seine Dateien oder Pakete geändert haben. Ein reiner Doku-Push liefert kein Release.',
            ],
          ],
        },
      ],
    },
    'git-aliases': {
      tagline: 'Kurze Git-Aliase, bereit für jeden Rechner.',
      lede: 'Jeder Alias ist ein kleines Skript in einem Repo, damit dieselben Befehle auf jedem Rechner laufen.',
      links: [],
      groups: [
        {
          features: [
            ['git a', 'Listet jeden Alias mit dem, was er tut.'],
            ['git sb', 'Wählt einen Branch per unscharfer Suche und wechselt in seinen Worktree.'],
            ['git db', 'Wählt Branches zum Löschen per unscharfer Suche.'],
            ['Sichere Installer', 'Sie fragen vor jeder Änderung und sichern jede Datei, die sie bearbeiten.'],
            ['Lint-Hook', 'Jeder Commit ins Repo startet den Linter.'],
            [
              'Auf den Standardzweig zurücksetzen',
              'git m holt und setzt hart auf den Standardzweig des Remotes zurück.',
            ],
            ['Releases', 'Jeder Push auf main, der die Prüfungen besteht, wird ein datiertes Release mit Notizen.'],
          ],
        },
      ],
    },
    'gh-review-notify': {
      tagline: 'Eine Mac-Mitteilung für jedes Review Ihrer Pull Requests.',
      lede: 'GitHub schickt Reviews per E-Mail, also kann eine Freigabe Stunden warten. Dieses Werkzeug prüft alle 3 Minuten und zeigt eine Mitteilung. Ein Klick öffnet den Kommentar.',
      links: [],
      groups: [
        {
          features: [
            ['Reviews und Kommentare', 'Jedes Review und jeder Kommentar zu Ihren offenen PRs, binnen 3 Minuten.'],
            ['Review-Anfragen', 'Eine Mitteilung, wenn jemand Sie namentlich um ein Review bittet.'],
            ['Kommentarschübe', 'Mehr als 4 neue Kommentare zu einem PR kommen als 1 Mitteilung.'],
            ['Stiller erster Lauf', 'Der erste Lauf merkt sich die letzten 3 Tage und zeigt davon keine an.'],
            ['Bot-Filter', 'Kommentare von Bots bleiben still, bis Sie sie einschalten.'],
            ['Status und Test', 'Ein Schalter druckt den Zustand, ein anderer sendet eine Testmitteilung.'],
            ['Releases', 'Jeder Push auf main, der die Prüfungen besteht, wird ein datiertes Release mit Notizen.'],
          ],
        },
      ],
    },
    'site-sources': {
      tagline: 'Eine Chrome-Erweiterung, die die Quellen jeder Seite als ein ZIP speichert.',
      lede: 'Im Popup auf Herunterladen drücken und dem Balken zusehen. Die Seite, jede geladene Datei und der Originalcode aus den Source Maps landen in einem ZIP unter Downloads.',
      links: [],
      groups: [
        {
          features: [
            [
              'Download aus dem Popup',
              'Das Symbol öffnet ein Popup mit der Website und einem Download-Knopf. Es läuft weiter, wenn das Popup schließt.',
            ],
            [
              'Fortschrittsbalken',
              'Zählt die gefundenen Dateien und füllt sich dann mit 12 von 40 heruntergeladen und den Fehlschlägen.',
            ],
            [
              'Ein ZIP',
              'Das aktuelle HTML und jedes Skript, Stylesheet, Bild und jede Schrift, wie auf dem Server abgelegt.',
            ],
            ['Originalquellen', 'Jede Source Map mit Code liefert die .ts-, .tsx- oder .vue-Dateien zurück.'],
            ['Sprachen', 'Das Popup folgt der Sprache von Chrome.'],
          ],
        },
      ],
    },
    'open-in-remote-repo': {
      tagline: 'Eine VS-Code-Erweiterung, die eine Datei auf GitHub, GitLab oder Bitbucket öffnet.',
      lede: 'Ein Fork von Open in GitHub von Stanislav Sysoev. Sie öffnet oder kopiert den Link zur Datei, ihrem Blame oder ihrem Verlauf, mit markierten Zeilen.',
      links: ['Marketplace'],
      groups: [
        {
          features: [
            ['Datei, Blame und Verlauf', 'Öffnet jedes davon auf dem entfernten Host, mit den markierten Zeilen.'],
            ['Link kopieren', 'Dieselben Links gehen in die Zwischenablage, mit einem Hinweis, der die URL zeigt.'],
            ['Aus dem Explorer', 'Ein Rechtsklick auf eine Datei oder einen Ordner öffnet oder kopiert den Link.'],
            ['Main oder master zuerst', 'Links zeigen auf einen Branch, der die Datei schon enthält.'],
            ['Hosts und eigene URLs', 'GitHub, GitHub-Server, GitLab, Bitbucket und Bitbucket Server.'],
            ['Sprachen', 'Befehle, Einstellungen und Meldungen folgen der Anzeigesprache von VS Code.'],
          ],
        },
      ],
    },
    archon: {
      tagline: 'Der Launcher des Studios, der Arbeit an Coding-Agenten verteilt.',
      lede: 'Archon ist ein Fenster für den ganzen Arbeitsordner. Es öffnet jede App auf dem Handy oder dem PC, gibt Claude Code Aufgaben in einer Konsole pro Repo und zeigt, was gerade läuft.',
      links: [],
      groups: [
        {
          title: 'Auf jeder Seite',
          features: [
            ['Frag Archon', 'Ein gesprochener oder getippter Befehl wählt das Werkzeug und öffnet seinen Tab.'],
            ['Laufleiste', 'Jeder laufende Job, mit bisheriger und restlicher Zeit.'],
          ],
        },
        {
          title: 'Jeden Tag',
          features: [
            [
              'Lumiere auf mehreren Geräten installieren',
              'Eine Windows-Verknüpfung aktualisiert den PC, LG-Fernseher und verbundene Android-Geräte. Danach zeigt sie das Ergebnis für jede Plattform.',
            ],
            ['Apps', 'Jede App auf Handy, TV oder PC installieren, aktualisieren und öffnen.'],
            ['Werbung auf diesem Handy', 'Blendet Werbung aus oder zeigt Testwerbung, in allen Apps oder einer.'],
            ['Aufgaben', 'Die offenen Punkte jeder TODO.md gehen mit einem Druck an einen Agenten.'],
            ['Sitzungen', 'Zu früh beendete Agentensitzungen laufen mit einem Haken weiter.'],
          ],
        },
        {
          title: 'Repos',
          features: [
            ['Agenten', 'Repos ankreuzen, eine Aufgabe wie ein Audit wählen, und jedes bekommt eine Konsole.'],
            ['Doku', 'README, docs und Specs jedes Repos, mit gezeichneten Diagrammen.'],
            ['Regeln', 'Die Regeln, die jeder Agent liest, und die Lücken jedes Repos.'],
            ['Branches', 'Jeder Branch und Worktree, mit Behalten, Mergen oder Löschen.'],
            ['Pakete', 'Jedes Paket mit seiner neuesten Version, aktualisiert von einem Agenten.'],
            ['Agentenkontext', 'Prüft Regeln und Skills des gewählten Repos, ohne Agenteneinstellungen zu ändern.'],
          ],
        },
        {
          title: 'Dienste',
          features: [
            ['CI, Reddit und Memories', 'Die Seiten von CI, Reddit Desk und dem NAS-Indexer in Tabs.'],
            [
              'Songs',
              'Die songfactory-Pipeline als Kacheln: ein- und ausschalten, einstellen, einzeln starten oder aus einem Thema ein ganzes Video machen.',
            ],
          ],
        },
        {
          title: 'Einstellungen',
          features: [
            ['Stimmen', 'Wählt die Stimme, mit der jeder Agent spricht.'],
            ['Schlüssel', 'Das Alter jedes CI-Secrets und die Erneuerung durch einen Agenten.'],
          ],
        },
        {
          title: 'Der PC',
          features: [
            ['Archon auf dem Handy', 'Archon im Tailnet, auf dem Handy als App geöffnet.'],
            ['PC wiederherstellen', 'Ein Skript bringt Klone, Regeln, Hooks und Tools auf einen neuen PC zurück.'],
            [
              'Arbeitsordner verschieben',
              'Verschiebt jeden Klon in einen neuen Ordner und passt jede Stelle an, die den alten nennt.',
            ],
            ['Repos synchronisieren', 'Klont fehlende Repos und holt die übrigen, 8 auf einmal.'],
          ],
        },
      ],
    },
    'agent-skills-private': {
      tagline: 'Die Regeln und Skills der Organisation über Agent Skills.',
      lede: 'Die Skills der Organisation workbench-soft. Sie verschieben Repos, richten CI ein, erneuern Secrets und lassen jede Agentensitzung gleich planen, ausliefern und berichten.',
      links: [],
      groups: [
        {
          features: [
            ['Repo verschieben', 'Verschiebt ein Repo in die Organisation und macht es privat, CI bleibt kostenlos.'],
            [
              'CI und Releases für jedes Repo',
              'Prüft jedes Repo auf Checks und Release und ergänzt die fehlenden. Ein Release baut neben Checks und erscheint, sobald sie bestehen.',
            ],
            ['Secrets erneuern', 'Erneuert CI-Secrets und Schlüssel, App für App.'],
            [
              'Arbeitsregeln',
              'Der Installer teilt private Regeln und den Skill-Katalog mit lokalen Agenten, einschließlich OpenCode.',
            ],
            [
              'MCP-Gateway',
              'Ein Gateway-Server steht für die Server von Google Play, GitHub, AdMob, AdSense und Reddit, sodass eine Sitzung 7 Werkzeuge statt 238 sieht.',
            ],
            ['Releases', 'Ein datiertes Release für jeden grünen Push auf main.'],
            [
              'Feature-Warteschlange',
              'Sitzungen an einer App wechseln sich bei gemeinsamen Dateien ab, danach folgt ein Release.',
            ],
            [
              'Kontinuierliche Verbesserung',
              'Acht stündliche ChatGPT-Aufgaben decken Design und Bedienbarkeit, Barrierefreiheit und Lokalisierung, Laufzeit, Builds und CI, Architektur, Zuverlässigkeit, Sicherheit und Qualität ab.',
            ],
          ],
        },
      ],
    },
    'memories-demo-webdav': {
      tagline: 'Ein Beispiel-NAS mit Fotos für die Google-Play-Prüfung.',
      lede: 'Ein WebDAV-Server mit Beispielfotos, damit sich ein Google-Play-Prüfer ohne eigenes NAS bei Memories anmelden kann. Er läuft als Cloudflare Worker im kostenlosen Tarif.',
      links: [],
      groups: [
        {
          features: [
            ['Beispielbibliothek', '42 Fotos und 2 Videos von 2015 bis 2025, einige mit Kartenpins.'],
            ['Anmeldung', 'Ein Prüfer-Login, so wie ein echtes NAS danach fragt.'],
            ['Hochladen und Sortieren', 'Hochladen und Verschieben gehen, ein nächtlicher Job räumt auf.'],
          ],
        },
      ],
    },
    'memories-windows': {
      tagline: 'Das erste Memories: eine App im Infobereich mit Sync-Dienst auf dem NAS.',
      lede: 'Ein Dienst in Docker auf dem NAS las das Datum jedes Fotos in eine Datenbank pro Tag. Die Windows-App saß im Infobereich und öffnete die Fotos von diesem Tag. Die Handy-App hat sie abgelöst.',
      links: [],
      groups: [
        {
          features: [
            ['Infobereich', 'Die App wartet im Infobereich. Ein Klick öffnet die Galerie.'],
            ['Tägliche Erinnerung', 'Einmal am Tag ruft eine Mitteilung zu den Fotos dieses Tages.'],
            [
              'Galerie nach Zeitraum',
              'Wählen Sie einen Tag oder eine Spanne von Jahren, und die Fotos laden beim Scrollen.',
            ],
            ['Fotofenster', 'Ein Foto groß, das nächste und das vorige eine Taste entfernt.'],
            ['Details und Karte', 'Die Kameradaten und der Ort auf einer Karte.'],
            ['Senden', 'Gewählte Fotos gehen in einem Schritt hinaus.'],
          ],
        },
      ],
    },
    shuttrix: {
      tagline: 'Mach dein Handy zur kreativen Kamera mit manueller Kontrolle.',
      lede: 'Fotografiere Sterne, Mond, Porträts, Makros und Langzeitbelichtungen. Nutze einfache Regler oder manuelle Einstellungen für Fokus, ISO, Verschluss und Weißabgleich, RAW und den Bildeditor.',
      links: ['App Store'],
      groups: [
        {
          features: [
            ['Einfach und Pro', 'Ein Glasschalter oben wählt den Modus. Eine neue Installation startet einfach.'],
            [
              'Einfacher Modus',
              'Objektivknöpfe über einem Zoomregler, dann Regler für Licht, Wärme und Farbe. Die Modi sitzen oben, so steht der Auslöser allein unter dem Daumen.',
            ],
            ['Nacht', 'Das Telefon baut das Foto aus mehreren Bildern, während ein Balken läuft.'],
            [
              'Astro',
              'Der Nachthimmel aus der Hand: scharfe Sterne, die Milchstraße und ein dunkler Himmel statt Grau oder Orange.',
            ],
            [
              'Mond',
              'Zoomt auf 10x und belichtet für den Mond, so zeigen sich Meere und Krater statt eines weißen Flecks.',
            ],
            ['Langzeitbelichtung', 'Verwischt Bewegung: seidiges Wasser, Lichtspuren, eine verblassende Menge.'],
            [
              'Porträt',
              'Was du antippst, bleibt scharf, nah oder 10 m entfernt, Person oder Ding. Der Rest wird weich, ein Regler stellt die Unschärfe ein.',
            ],
            ['Mini', 'Ein Tilt-Shift-Spielzeuglook in Fotos und Videos, mit der Unschärfe schon in der Live-Vorschau.'],
            [
              'Makro',
              'Ein Käfer oder ein Tropfen aus 2 bis 3 cm, so groß wie das Telefon es zulässt, mit der Bildbreite in mm.',
            ],
            ['Panorama', 'Ein breites Foto aus einer langsamen Drehung, auf dem Telefon zusammengesetzt.'],
            ['Zeitlupe', 'Ein Video mit 120 oder 240 Bildern pro Sekunde, das verlangsamt abspielt.'],
            [
              'Zeitraffer',
              'Ein Bild pro halbe Sekunde, 15-mal schneller abgespielt: Wolken, Sonnenuntergänge, Menschenmengen.',
            ],
            [
              'Objektive',
              'Ein Knopf pro Objektiv des Telefons über einer Zoomskala. Beim Selfie passt sich der Zoom an die Personen im Bild an.',
            ],
            [
              'Fokus',
              'AF-C folgt bewegten Motiven und Gesichtern. Ein Tipp fokussiert einen Punkt, und das Fokusfeld lässt sich ziehen.',
            ],
            [
              'Fokus-Peaking',
              'Dünne grüne Linien markieren die scharfen Kanten in der Vorschau. Fotos und Videos bleiben ohne sie.',
            ],
            ['Weißabgleich', 'Auto, Voreinstellungen oder Kelvin auf einem Rad.'],
            [
              'Belichtung',
              'ISO und Belichtungszeit automatisch oder manuell. Licht und EV nutzen den gesamten Korrekturbereich der Kamera. Auto belichtet dunkle Szenen stärker unter.',
            ],
            [
              'Auto-Abstimmung',
              'Ein Knopf im einfachen Modus oder ein Tippen aufs Bild stellt Licht, Wärme und Farbe auf die Szene ein.',
            ],
            ['Farbe', 'Ein Sättigungswert für das COLOR-Rad und den Farbregler.'],
            [
              'Foto, Video und Blitz',
              'Normales Foto löst bei Berührung ohne zusätzliche Fokuswartezeit oder spätere Bildserie aus. Blitz, RAW und Hardware-Fallback können später aufnehmen. Halten startet Video.',
            ],
            ['Ort- und Kameradaten', 'Jede Aufnahme trägt Ort und Einstellungen als EXIF-Tags.'],
            ['Foto- und Videogröße', 'Die Einstellungen wählen die Größe von Foto und Video.'],
            [
              'Fotoformat und Originale',
              'WebP, JPEG, PNG oder RAW + JPEG, auf Wunsch dazu das Kameraoriginal und eine Kopie nur mit Farbe.',
            ],
            [
              'Mehrbild-Foto',
              'Ein normales Foto fügt 5 schnelle Bilder zu einem zusammen, mit halb so viel Rauschen und schärferen Kanten.',
            ],
            [
              'Fotos verbessern',
              'Enhance verstärkt Farben, Schärfe und Schatten. Ohne Enhance nutzen unterstützte normale Kameras eine feste sRGB-Kurve. Nachtmodus und andere Kameras behalten ihre Verarbeitung.',
            ],
            [
              'Raw-Foto',
              'Baut das Foto aus den Rohbildern des Sensors bis zum Auslösen, mit weniger Rauschen und mehr Details. Ein Raum vor einem hellen Fenster bleibt hell. Standardmäßig an.',
            ],
            ['QR-Codes', 'Ein Code in der Vorschau bekommt Klammern und einen Knopf zum Öffnen.'],
            ['Uhr', 'Die Uhrzeit oben links, wo sonst die Uhr des Telefons steht, abseits der Tasten.'],
            [
              'Galerie',
              'Ausgewählte Fotos und Videos gemeinsam teilen. Das Kamera-Vorschaubild wird nach Löschungen in der Galerie aktualisiert.',
            ],
            [
              'Plus',
              'Jeder Plus-Modus gibt 3 Aufnahmen gratis: Astro, Mond, Langzeit, Makro, Mini, Mini-Video, Zeitlupe und Zeitraffer. Die Kamera zeigt, wie viele übrig sind, und eine Gratisaufnahme bleibt in der Galerie. Ein Kauf öffnet jeden Modus ohne Limit und blendet die Werbung aus.',
            ],
            ['Werbung', 'Ein Banner unter dem Galerieraster. Ein einmaliger Kauf entfernt es.'],
            [
              'Fotos bearbeiten',
              'Der gemeinsame Editor von Memories und Shuttrix schneidet zu, dreht, zeichnet und fügt Beschriftungen hinzu. Speichern ersetzt die Datei, Kopie speichern schreibt ein neues JPEG.',
            ],
            ['Schnellstart', 'Zweimal die Ein-Taste öffnet Shuttrix, auch über dem Sperrbildschirm.'],
            ['Updates', 'Ein Build außerhalb eines Stores holt seine neue Version von GitHub.'],
            [
              'Fehlerberichte',
              'Die Einstellungen senden das aktuelle Protokoll mit einer Notiz. Nach einem Absturz sendet der nächste Start das Protokoll dieses Moments.',
            ],
            ['Sprachen', 'In 9 Sprachen, nach der Sprache von Telefon oder Browser.'],
            [
              'Licht, Unschärfe und Schriften',
              'Belichtung von −6 bis +6 EV, Farbton, Schatten und Lichter. Elliptische Hintergrundunschärfe und Tilt-Shift mit einstellbarem scharfem Bereich. Beschriftungen bieten serifenlose, Serifenschrift und Monospace. Aufnahmeparameter bleiben ausgeschlossen.',
            ],
            [
              'iPhone-App',
              'Dieselbe Kamera auf dem iPhone: die Räder, RAW und ProRAW, die gebauten Modi und Käufe im App Store. Sie ist im App Store. Ein-Taste und Sperrbildschirm bleiben auf Android.',
            ],
          ],
        },
      ],
    },
    farnear: {
      tagline: 'Mehr als ein Videoanruf: Verbringt Zeit miteinander.',
      lede: 'Lade Freunde und Familie per Link ohne Konto ein. Zeichnet auf einem gemeinsamen Board, schaut Videos, teilt Fotos und Dokumente, spielt oder unterrichtet.',
      links: ['farnear.workbench-soft.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Farnear installieren',
              'Ein Installationsknopf und ein Link für die Familie. Das Symbol öffnet gespeicherte Räume, neue Anrufe und den Beitritt.',
            ],
            [
              'Anrufe per Link',
              'Ein Link ist der Raum. Der Ersteller tritt sofort bei. Gäste wählen Mikrofon, Kamera und Lautsprecher.',
            ],
            [
              'Abgebrochenen Anruf retten',
              'Ein abgebrochener Anruf versucht es 3 Mal neu und bietet dann Erneut versuchen an.',
            ],
            [
              'Zurück zum Anruf',
              'App gewechselt? Der Link verbindet erneut ohne Taste, und die Startseite zeigt „Zurück zum Anruf“.',
            ],
            [
              'Relais für gesperrte Netze',
              'Cloudflare TURN springt ein, wenn der direkte Weg zwischen den Netzen scheitert.',
            ],
            [
              'Anruflink teilen',
              'Jede Person im Anruf kann den Link kopieren oder per Gmail, E-Mail, WhatsApp, Telegram oder einer anderen App senden.',
            ],
            [
              'Mit Raumcode beitreten',
              'Ein Code aus 6 Zeichen, vorgelesen oder auf der Startseite getippt, öffnet den Anruf, solange jemand darin ist.',
            ],
            ['Gespeicherte Räume', 'Ein Raumlink unter einem Namen wie Mama. Derselbe Link geht jedes Mal.'],
            [
              'Tafel',
              'Alle zeichnen mit Stift, Textmarker oder verblassendem Laser. Ein Zug zeichnet Linie, Pfeil, Rechteck oder Kreis. Eigene Linien lassen sich löschen und rückgängig machen. Jede Person zoomt eine Seite auf dem eigenen Bildschirm.',
            ],
            [
              'Bild oder Video teilen',
              'Eine Person lädt ein Bild oder Video bis 100 MB hoch. Alle sehen es und zeichnen darauf.',
            ],
            [
              'Musik auf der Tafel',
              'Eine Musikdatei zeigt ihr Spektrogramm mit logarithmischer Frequenzachse, darüber Bitrate, Abtastrate und Codec. Der Player der teilenden Person spielt sie bei allen ab.',
            ],
            [
              'Unterricht',
              'Ein Unterrichtsraum: Folien vor dem Anruf vorbereiten, Stift sperren, Timer, und die Schüler folgen Seite und Zoom. Die Folien behalten ihre Linien für die nächste Stunde, lassen sich auf ein anderes Gerät exportieren, und der Schüler lädt nur neue Dateien.',
            ],
            [
              'Unterrichtsaufgaben',
              'Eine schnelle Frage mit Ja oder Nein oder bis zu 4 Antworten, ein eigenes Heft für jeden Schüler, das die Lehrkraft im Raster sieht, und Wörter und Stempel, die die Schüler an ihren Platz ziehen.',
            ],
            [
              'Kontakte und Klingeln',
              'Ein Tippen auf eine Person lässt ihr Telefon klingeln, mit Annehmen und Ablehnen. Ohne Anmeldung. Eine Textnachricht kommt als Benachrichtigung an.',
            ],
            [
              'Werbung und entfernen',
              'Werbung rund um den Anruf, keine während des Anrufs. Ein Kauf für A$2.99 entfernt sie in den Räumen des Käufers.',
            ],
            [
              'Farnear Pro',
              'Die Tafel ist kostenlos. YouTube gemeinsam, Dateien auf der Tafel, Unterricht und Ausmalen öffnen sich je in 3 Anrufen kostenlos. Ein Kauf für A$5.99 unter Android hebt die Grenze auf und entfernt Werbung.',
            ],
            [
              'Android-App',
              'Die Web-App in einer Android-Hülle, mit signierten APK- und AAB-Releases und datierten Versionen.',
            ],
            [
              'iPhone-App',
              'Dieselbe App auf dem iPhone, mit Käufen über den App Store und dem iPhone-Teilen-Menü. Sie ist im App Store.',
            ],
            ['Sprachen', 'In 9 Sprachen, nach der Sprache von Telefon oder Browser.'],
            ['App-Symbol', 'Ein Neon-Telefonportal, unter Android und im Web.'],
            [
              'Anrufbühne',
              'Der Anruf füllt das Fenster. Eine Kachel ist groß, die anderen stehen in einer Leiste. Ein Tipp heftet eine Kachel groß an. In den Gerätedetails eines anderen Teilnehmers lässt sich dessen Mikrofon oder Kamera umschalten.',
            ],
            [
              'Bildschirm teilen',
              'Eine Person teilt einen Bildschirm, ein Fenster oder einen Tab. Die anderen sehen ihn groß und zeichnen darüber.',
            ],
            [
              'Foto aufnehmen',
              'Speichert den Anruf mit Tafel und geteiltem Bildschirm als PNG in Downloads. Das Bild bleibt auf dem Gerät.',
            ],
            [
              'Ihr Name',
              'Der Name, den die anderen auf Ihrer Kachel sehen. Ändern Sie ihn auf der Startseite oder in den Einstellungen.',
            ],
            [
              'Videohintergrund',
              'Machen Sie den Raum hinter sich unscharf, oder setzen Sie eine gezeichnete Szene oder ein eigenes Bild dorthin.',
            ],
            [
              'Transkript und Zusammenfassung',
              'Ein Gerät schreibt mit, was jede Person sagt. Der Text bleibt beim gespeicherten Anruf, mit einer Zusammenfassung pro Anruf.',
            ],

            [
              'Stockende Medien wiederherstellen',
              'Eingehender Ton und Video werden getrennt geprüft. Bei Stillstand wird die Verbindung ohne Neuladen mit begrenzten Versuchen wiederhergestellt.',
            ],
            [
              'Gemeinsame Anrufnamen',
              'Der Raumname wird zwischen Teilnehmern abgeglichen und mit dem Link gespeichert.',
            ],
            [
              'Gemeinsame Dokumente auf dem Board',
              'PDF oder PowerPoint teilen, Seiten gemeinsam wechseln und die Datei entfernen, ohne Zeichnungen zu löschen.',
            ],
            [
              'Text auf dem Board',
              'Die T-Taste schreibt Text auf das Board, über eine Datei oder einen Bildschirm. Alle sehen ihn und können ihn ändern, radieren oder rückgängig machen.',
            ],
            [
              'Stempel auf der Tafel',
              'Ein Stern, ein Haken, ein Kreuz, ein Herz oder ein Gut-gemacht-Abzeichen landet mit einem Tipp auf der Tafel, in Farbe und Größe des Stifts, für alle.',
            ],
            [
              'Seiten der Tafel',
              'Neue Seite öffnet für alle eine leere Seite auf der Tafel. Die Pfeile blättern, und jede Seite behält ihre Linien.',
            ],
            [
              'Ausmalen',
              'Eine Katze, ein Fisch, ein Haus, ein Auto und eine Blume zum Ausmalen. Ein Tipp mit Füllen färbt eine Fläche für alle.',
            ],
            [
              'Tic-Tac-Toe',
              'Ein Spiel für 2 auf der Tafel. Jeder Bildschirm zeigt, wer dran ist, wer gewinnt und die Gewinnreihe.',
            ],
            [
              'YouTube gemeinsam',
              'Ein eingefügter YouTube-Link läuft für alle auf der Tafel. Abspielen, Pause und Springen auf einem Gerät bewegen alle.',
            ],
            [
              'Kontakte und Räume',
              'Die Startseite listet Kontakte und Räume. Ein Kontakt ist eine Person, ein Raum ist ein Link für mehrere Leute.',
            ],
            [
              'Suche und Linkvorschau',
              'Suchmaschinen lesen die Startseite in 9 Sprachen. Ein geteilter Link zeigt Symbol und Namen von Farnear.',
            ],
            [
              'Nachrichten im Anruf',
              'Ein Nachrichten-Knopf im Anruf sendet kurze Zeilen, die auch ankommen, wenn das Video nicht verbindet.',
            ],
            ['Hinweise an Knöpfen', 'Jeder Symbolknopf zeigt seinen Namen beim Überfahren oder langen Drücken.'],
            [
              'Farnear schließen und Berechtigungen entziehen',
              'Ein Aus-Knopf beendet den Anruf und das Klingeln. Ab Android 13 entzieht sich die App auch Kamera, Mikrofon und Benachrichtigungen.',
            ],
            [
              'Reaktionen und gehobene Hände',
              'Ein Herz, Applaus, Lachen, Party oder Feuerwerk steigt von deiner Kachel und über der Tafel auf. Eine gehobene Hand bleibt, bis du sie senkst.',
            ],
            [
              'Einladung wiederherstellen',
              'Brechen Sie die Suche nach einem Raumcode ab oder ändern Sie ihn während der Suche. Schlägt das Kopieren oder Teilen fehl, können Sie die ganze Einladung auswählen und manuell senden.',
            ],
          ],
        },
      ],
    },
    skyaltar: {
      tagline: 'Entdecke den Sternenhimmel durch die Augen alter Kulturen.',
      lede: 'Richte das Handy zum Himmel, finde Sterne, Planeten und Sternbilder, entdecke ihre Legenden und wechsle zwischen illustrierten Kulturwelten mit Ambient-Musik.',
      links: ['Astrologie-Ratgeber', 'App Store'],
      groups: [
        {
          features: [
            [
              'Himmelsansicht',
              'Sterne, Sonne, Mond, Planeten und 88 Sternbilder über der Kamera oder von Hand gedreht. Ein Kompass zeigt Norden, oben und unten.',
            ],
            [
              'Uhr',
              'Eine ruhige Uhr mit Datum oben am Himmel, in der Schrift des Themas. Sie wird mit den Tasten blasser.',
            ],
            [
              'Kamerasterne',
              'Das Kamerabild bleibt gedämpft. Sterne darauf funkeln mit einer Funkenspur und leuchten golden auf, wenn sie zum Himmel passen.',
            ],
            [
              'Kulturthemen',
              '19 Kulturen, von Griechenland und Rom bis zu den Inka, Sumer, der Steinzeit und dem keltischen Elfenhain. Die Galerie zeigt die 28 Bilder jeder Kultur.',
            ],
            [
              'Hintergrundmusik',
              'Jede Kultur spielt ihr eigenes ruhiges Stück auf ihren alten Instrumenten, Griechenland den Song „Sky Altar“ von Lyrienne. Schalte die Musik aus oder spiele eigene Dateien oder einen ganzen Ordner.',
            ],
            ['Werbung und Werbefreiheit', 'Werbung bleibt vom Himmel fern. Ein Kauf für $2.99 entfernt sie.'],
            [
              'Sky Altar Pro',
              'Ein Kauf für A$4.99 schaltet 18 weitere Kulturen, eigene Musik sowie jeden Tipp in Heute und Match in Deine Sterne frei. Die Werbung verschwindet. Ohne Pro ist jede Nacht eine Pro-Kultur gratis, Heute zeigt den ersten Tipp, und Match öffnet für 3 Paare.',
            ],
            ['App-Sprachen', 'Die Ansichten und die Sternbildnamen in 9 Sprachen.'],
            [
              'Updates von GitHub',
              'Die Android-App findet eine neue Version und installiert sie. Die Einstellungen haben „Nach Updates suchen“.',
            ],
            [
              'Astrologie',
              'Von links hereinwischen für das Geburtshoroskop, Tipps für den Tag und einen Match-Wert. Das Sternzeichen des Tages leuchtet am Himmel.',
            ],
            ['Sternbild-Navigation', 'Ein Sternbild nach Namen suchen, und der Himmel dreht sich zu dem angetippten.'],
            [
              'Sternbildsagen',
              'Jedes Sternbild hat eine Karte mit der Sage aus der Kultur des Themas, Sehenswertem und den hellsten Sternen mit ihrer Entfernung. Aus der Galerie dreht sich der Himmel dorthin. Ein Tippen auf ein Sternbild zeigt die Figur des Themas, und ein Knopf liest die Sage vor.',
            ],
            [
              'Lange Listen',
              'Auf Android zieht ein Finger den Scrollregler der Sternbildliste und der Themengalerie an jede Stelle.',
            ],
          ],
        },
      ],
    },
    memoire: {
      tagline: 'Vokabeln, die bleiben – in wenigen Minuten täglich.',
      lede: 'Lerne Englisch oder Russisch mit verteilten Wiederholungen, Bildern, Ton und Gesprächen. Ergänze eigene Wörter und synchronisiere deinen Fortschritt.',
      links: ['App Store'],
      groups: [
        {
          features: [
            ['Wortrunden', 'Kurze Kartenrunden: fällige Wörter zuerst, neue dazwischen.'],
            ['Arten zu fragen', 'Eine Karte fragt nach Bedeutung, Wort, Gehörtem oder Schreibung.'],
            ['Wort hinzufügen', 'Ein Wort eintippen und Karten mit Übersetzungen und Beispielen bekommen.'],
            ['Bilder', 'Eine Karte zeigt das Foto aus dem Wikipedia-Artikel des Wortes.'],
            ['Eingebaute Wörter', 'Etwa 8.000 englische Wörter mit CEFR-Stufen und russischen Übersetzungen.'],
            ['Einstufungstest', 'Bis zu 6 Runden Ja oder Nein zu echten und erfundenen Wörtern setzen das Niveau.'],
            ['Themen', '14 Themen wie IT, Reisen, Essen und Kinderwörter.'],
            ['Erinnerungen', 'Lokale Hinweise zu festen Zeiten, nur wenn Wörter warten.'],
            ['Meine Wörter', 'Eine Kartenliste mit Suche, Sternen und Löschen.'],
            ['Aussehen und Sprache', 'Helles und dunkles Design, die Bildschirme in 9 Sprachen.'],
            ['Gesprächsübung', 'Ein Chat zu einer Szene wie Café oder Vorstellungsgespräch, auf dem eigenen Niveau.'],
            ['Abgleich zwischen Geräten', 'Dieselben Karten auf Telefon, Tablet und Browser, per Code gekoppelt.'],
            ['Widget auf dem Startbildschirm', 'Die Zahl wartender Wörter und ein Wort mit Bedeutung.'],
            [
              'Werbung und Werbung entfernen',
              'Ein Banner und eine Vollbildanzeige auf Android. Ein einmaliger Kauf entfernt sie. Über dem Banner sitzt ein Chip Werbung entfernen.',
            ],
            [
              'Ton',
              'Wörter kommen in voller Lautstärke aus dem Telefonlautsprecher. Die Einstellungen erlauben Bluetooth oder die Systemlautstärke.',
            ],
            [
              'Memoire Pro',
              'Ein Kauf für A$5.99 auf Android schaltet Sprechübungen, Sync, das Widget und alle 14 Themen frei und blendet die Werbung aus. Ohne Pro gibt es 3 Gespräche pro Woche und jede Woche ein Pro-Thema gratis.',
            ],
            [
              'Updates',
              'Die APK von GitHub meldet eine neue Memoire, lädt sie herunter und öffnet den Android-Installer.',
            ],
          ],
        },
      ],
    },
    'lumiere-player': {
      tagline: 'Filme, Musik und Hörbücher aus deinen eigenen Dateien in einem Player.',
      lede: 'Öffne lokale Ordner, USB oder Netzwerkfreigaben ohne Bibliothekseinrichtung. Suche auf unterstützten Geräten per Sprache und setze die Wiedergabe auf Handy, TV oder Computer fort.',
      links: [],
      groups: [
        {
          features: [
            [
              'Ordner direkt öffnen und abspielen',
              'Öffnet sofort einen Ordnerbaum von Handy, USB-Sticks und NAS und spielt eine Datei ohne Einrichtung oder Scan. Die aktuelle Datei bleibt beim Blättern hervorgehoben. Eine Datei aus Explorer oder Finder öffnet ihre Ordner und scrollt zur Datei. Aktueller Titel in der Musikleiste führt zum laufenden Song. Bei jedem neuen Song öffnen sich seine Ordner und die Liste scrollt zu seiner Zeile. Pause und Fortsetzen behalten die Scrollposition.',
            ],
            [
              'Optionale Bibliothek und NAS-Suche',
              'Findet das NAS im Netzwerk, sodass nur die Anmeldung fehlt, und lässt seine Freigaben ankreuzen. Ordner für Filme, Serien, Zeichentrick, Musik und Hörbücher sind optional und füllen die Suche.',
            ],
            ['Fortsetzen', 'Jede Datei merkt sich die Stelle, die Liste zeigt den Fortschritt.'],
            ['Untertitel und Ton', 'Eingebettete Spuren und Dateien im selben Ordner, auch Kyrillisch.'],
            ['Steuerung', '10 oder 30 Sekunden springen, Tempo ändern, Zufall und Wiederholen.'],
            ['Updates', 'Findet neue Releases auf GitHub beim Start oder unter Updates.'],
            ['Werbung', 'Ein Banner auf dem Startbildschirm, mit einmaliger Freischaltung im Play-Build.'],
            ['Sprachen', 'In 9 Sprachen, nach der Sprache von Telefon oder Browser.'],
            [
              'Touch am Telefon',
              'Tippen für die Leiste, Doppeltipp an der Seite springt, Ziehen spult, Wischen für Helligkeit und Lautstärke, dazu eine Touch-Sperre.',
            ],
            [
              'Player-Tasten',
              'Kompakte Tasten lassen mehr vom Film sichtbar. Weitere Aktionen liegen unter …, angeheftete Tasten und ihre Reihenfolge bleiben gespeichert. Nach unten wechselt zur nächsten Reihe und blendet die Leiste erst aus der untersten Reihe aus.',
            ],
            ['Sponsoren überspringen', 'Mit yt-dlp gespeicherte Videos überspringen ihre SponsorBlock-Abschnitte.'],
            [
              'Telefonlautsprecher',
              'Auf dem Telefon kommt das Video in voller Lautstärke aus dem Lautsprecher, auch mit Bluetooth. Bluetooth und Systemlautstärke lassen sich einschalten. Spielt ein Bluetooth-Gerät keinen Ton, etwa ein Auto im Radiobetrieb, kommt der Ton wieder aus dem Telefon.',
            ],
            [
              'Aussehen',
              'Ein ruhiges, dunkles Design im Stil von Google TV, ein weißer Fokus und ein Player, der aufs Telefon passt.',
            ],
            ['Musikbibliothek', 'Ordner auf Handy, USB und NAS in einer Mediathek, im Hintergrund durchsucht.'],
            [
              'Musikplayer',
              'Künstler und Songs liegen auf dem Startbildschirm neben den Laufwerken. Die Player-Leiste bleibt auf jedem Bildschirm außer Video, mit Brotkrumen und Sortierung nach Künstler. Live-Titel werden übersprungen, standardmäßig an.',
            ],
            [
              'MusicBrainz und YouTube',
              'Hey Lumi spielt einen Song, einen Künstler oder einen Stil, den kein Ordner hat. MusicBrainz nennt die Songs, YouTube spielt sie.',
            ],
            [
              'Hörbücher',
              'Buchordner nach Autor, jedes Buch mit Cover und Fortschritt. Ein Buch geht dort weiter, wo es stoppte, nach einer Pause etwas früher. Nach einem falschen Sprung geht ein Kapitel an derselben Stelle weiter.',
            ],
            [
              'Videothek',
              'Videoordner zeigen Serien, Staffeln und Folgen, auch bei krummen Dateinamen. Sag „Hey Lumi, spiel Zeichentrick“ oder eine Serie mit Staffel und Folge. Die Suche findet Filme und Titel, getippt oder in die Google-TV-Fernbedienung gesagt. Sie findet Filme auch nach Regie, Besetzung, Genre oder Jahr. Die Daten dazu legt der LG-Fernseher auf dem NAS ab.',
            ],
            ['Tabs finden', 'Mit Guitar Upscale öffnet ein Gitarrenknopf die Tabs des laufenden Songs.'],
            [
              'Google-Play-Version',
              'Google Play aktualisiert sie, und Medienrechte ersetzen den Zugriff auf alle Dateien.',
            ],
            [
              'Sprachbefehle',
              'Sag Hey Lumi, dann play und einen Song oder volume 40, auf Englisch oder Russisch, auch bei gesperrtem Telefon. Ein Pulsieren zeigt, dass es zuhört. Turn on Bluetooth verbindet Lautsprecher oder Kopfhörer und nennt sie. Play the last album of In Flames spielt genau dieses Album, ebenso das Album eines Jahres wie 2016.',
            ],
            [
              'Online-Musik',
              'In der APK von GitHub spielt Hey Lumi einen Song, eine Band, ein Album oder einen Stil, die in keinem Ordner liegen, gefunden im MusicBrainz-Katalog.',
            ],
            [
              'Lumiere Pro',
              'Ein Kauf schaltet Sprachbefehle und Hey Lumi frei und entfernt die Werbung. Die Sprachsteuerung ist die ersten 7 Tage kostenlos.',
            ],
            [
              'App für LG webOS',
              'Eine webOS-App für LG-Fernseher zeigt USB-Sticks und NAS-Ordner als Baum, findet das NAS im Netzwerk, sodass nur der Login fehlt, und spielt mit Tasten auf dem Bildschirm, Untertitel- und Tonspurwahl und einem Filmtitel, den Sie in die Magic Remote sagen. Beim ersten Start wählen Sie die Ordner mit Filmen, Serien, Zeichentrick, Musik und Hörbüchern, und der Baum zeigt sie nach Art. Lumiere hält den Index selbst aktuell, und ein Titel wie Paddington startet sofort.',
            ],
            [
              'App für Windows und Mac',
              'Die LG-TV-App als Desktop-App für Windows und Mac. Sie zeigt den persönlichen Ordner, jedes Laufwerk und jedes NAS und spielt mit Tastatur oder Maus. Unter Windows aktualisiert sie sich selbst. Sie startet mit „Dateien öffnen“ und „Ordner öffnen“, die sofort abspielen, und nimmt Mediathek-Ordner je Medientyp über den Systemdialog.',
            ],
            [
              'Weiterschauen',
              'Bis zu 20 zuletzt gesehene Filme, Folgen und Bücher mit Fortschritt. Eine Zeile spielt dort weiter, wo du aufgehört hast, und nach einer fertigen Folge kommt die nächste.',
            ],
            [
              'Filmlook',
              'Ein leichtes bewegtes Korn über dem Bild, gemerkt für den nächsten Film. Google TV schaltet zudem auf die Bildrate des Films.',
            ],
            [
              'Gefangene Songs',
              'Jeder Song, den SongCatcher erkennt, landet in den Lieblingssongs, auch bei geschlossener App. Einen Song, den kein Ordner hat, spielt YouTube.',
            ],
            [
              'Titel von Filmen, Serien und Büchern',
              'Der russische und englische Titel mit Jahr aus Wikidata, darunter klein und grau der Dateiname.',
            ],
            [
              'Bibliothek scannen',
              'Eine Zeile über der Startliste nennt den Ordner, der gerade gelesen wird, die fertigen Ordner und die Restzeit, mit einem Balken. Ordner auf verschiedenen Geräten werden gleichzeitig gescannt. „Scan stoppen“ und „Bibliothek neu scannen“ stehen in den Einstellungen. Handy, Google TV, LG TV und Desktop verhalten sich gleich.',
            ],
            [
              '„Alle abspielen“ und „Alle zufällig“ für einen Ordner',
              '„Alle abspielen“ und „Alle zufällig“ sind Symbolschaltflächen rechts in jeder Ordnerzeile, ob geöffnet oder geschlossen. „Alle abspielen“ spielt jeden Film oder Song im Ordner und in seinen Unterordnern, in der Reihenfolge des Baums. „Alle zufällig“ spielt dieselben Dateien in zufälliger Reihenfolge.',
            ],
            [
              'Brotkrumen und eine Ebene hoch oder runter',
              'Eine Reihe von Schaltflächen über jeder Liste zeigt den Pfad zur aktuellen Ebene, und ein Druck auf eine springt dorthin. „Hoch“, Zurück auf der Fernbedienung oder Escape geht eine Ebene höher, und die Zeile, von der du kamst, bekommt den Fokus.',
            ],
            [
              'Lumiere als Standardplayer',
              'Wähle Lumiere einmal unter „Öffnen mit“, und ein Film oder Song aus einem Dateimanager, den Downloads, einem Chat oder dem Explorer spielt sofort in Lumiere, ohne Scan der Mediathek. Auf dem Handy, dem Google TV, Windows und dem Mac. Der LG-Fernseher gibt Apps keine Dateitypen.',
            ],
            [
              'Vier Startbereiche und Inhaltsfilter',
              'Zuletzt / Fortsetzen, Favoriten, Geräte und Bibliothek bleiben sichtbar. Filtern Sie Filme, Serien, Zeichentrick, Musik oder Hörbücher unabhängig vom Bereich; Zurück führt von einer Startansicht zu Zuletzt.',
            ],
            [
              'Spulen mit dem Headset',
              'Bluetooth Weiter und Zurück spulen die aktuelle Datei. Automatik nutzt fünf Sekunden pro Tipp und beschleunigt gehaltene Befehle auf Schritte bis 120 Sekunden; feste Schritte sind wählbar. Das Gerät muss den Befehl liefern.',
            ],
          ],
        },
      ],
    },
    'property-trends': {
      tagline: 'Finde bezahlbare Wohngegenden und verfolge ihre Preisentwicklung.',
      lede: 'Vergleiche Kaufpreise und Mieten auf einer Australienkarte, filtere nach Budget und Immobilientyp, prüfe historische Preise und öffne aktuelle Angebote.',
      links: ['Karte öffnen'],
      groups: [
        {
          features: [
            ['Preiskarte', 'Jeder Vorort nach seinem mittleren Verkaufspreis gefärbt.'],
            ['Filter', 'Die Art der Immobilie und der Zeitraum der Karte.'],
            ['Angebote auf realestate.com.au', 'Knöpfe öffnen dieselbe Suche auf realestate.com.au.'],
            ['Vorortkarte und Verlauf', 'Der Median eines Vororts, die Zahl der Verkäufe und ein Diagramm über Jahre.'],
            ['Suche', 'Findet einen Vorort nach Name oder Postleitzahl und fliegt hin.'],
            ['Sprachen', 'In 9 Sprachen, nach der Sprache von Telefon oder Browser.'],
            [
              'Mieten',
              'Jede Postleitzahl in NSW, VIC, QLD, SA und TAS nach der mittleren Wochenmiete neuer Verträge gefärbt.',
            ],
            ['Aus dem Browser installieren', 'Die Web-Version installiert sich als App mit eigenem Symbol.'],
            [
              'Werbung und Werbung entfernen',
              'Ein AdMob-Banner unter der Karte auf Android. Ein einmaliger Kauf für A$2.99 entfernt ihn. Die Website zeigt keine Werbung.',
            ],
            [
              'Property Trends Pro',
              'Ein Kauf für A$5.99 unter Android schaltet Mieten und die ganze Preisgeschichte frei und entfernt die Werbung. Die kostenlose App öffnet beides für 3 Vororte am Tag.',
            ],
            [
              'iPhone-App',
              'Dieselbe Karte, Pro und die Sprachen auf dem iPhone, aus demselben Code. Sie kommt in den App Store, sobald das Entwicklerkonto steht.',
            ],
          ],
        },
      ],
    },
    neurohop: {
      tagline: 'Neuropsychologische Spiele für Kinder von 2 bis 12, mit Schritt-für-Schritt-Anleitung.',
      lede: 'Eine Spielesammlung für Eltern und Fachleute. Wähle das Alter, den Hirnblock nach Lurija und das Ziel, etwa Aufmerksamkeit oder Selbstkontrolle, und erhalte Spiele mit den Schritten, dem Ziel und Wegen, sie leichter oder schwerer zu machen.',
      links: ['neurohop.workbench-soft.com', 'Datenschutzerklärung'],
      groups: [
        {
          features: [
            [
              'Katalog mit Filtern und Suche',
              'Karten mit Bild, Alter, kurzem Text und Hauptziel. Filter nach Alter, Hirnblock, Ziel, Format und Material lassen sich kombinieren, und die Suche findet schon beim Tippen.',
            ],
            [
              'Spielseite',
              'Jedes Spiel in Abschnitten: Alter, Beschreibung, Ziel, Material, Schritte, leichter, schwerer, Varianten und Tipps. Jedes Spiel hat einen eigenen Link. Die Spieltexte sind russisch, die Oberfläche gibt es in 9 Sprachen.',
            ],
            ['Premium-Spiele', 'Eine Premium-Karte zeigt ein Schloss. Das Workbench-Abo öffnet das ganze Spiel.'],
            [
              'Gratisspiel der Woche',
              'Jede Woche ist ein Premium-Spiel ohne Anmeldung und ohne Abo offen. Auf der Karte steht „Diese Woche gratis“, und die Seite nennt den Tag, an dem das nächste Spiel öffnet.',
            ],
            ['Werbung', 'AdMob-Banner in der App und AdSense auf der Website. Das Abo blendet sie aus.'],
            [
              'Einstellungen und der Workbench-Plan',
              'Anmeldung mit Google, die Sprache, der Plan mit Kaufen und Wiederherstellen auf Android, Werbe-Datenschutz und Konto löschen.',
            ],
            [
              'Admin',
              'Jedes Spiel bearbeiten, sein Bild hochladen, die Listen der Ziele und Formate pflegen und viele Spiele aus einer CSV-Datei importieren.',
            ],
            [
              'App-Symbol und Store-Eintrag',
              'Ein weiches, lächelndes Gehirn auf pfirsichfarbener Kachel. Die Android-App kommt nach der Prüfung zu Google Play, die iPhone-App folgt.',
            ],
          ],
        },
      ],
    },
    tripforge: {
      tagline: 'Aus wenigen Worten wird ein Reiseplan mit Preisen.',
      lede: 'Nenne Ziele, Termine und Mitreisende. Entdecke Flüge, Routen, Hotels, Mietwagen und günstigere Alternativtermine; sende Orte an Tick-a-Lot.',
      links: ['tripforge.workbench-soft.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Fragen',
              'Orte aus einer Liste von Ländern und Städten wählen, einen Monat oder Tag im Kalender, die Nächte und wer mitkommt, oder einen Link aus Tick-a-Lot öffnen.',
            ],
            [
              'Flüge',
              'Die günstigsten Hin- und Rückflüge rund um das Datum, ein Preiskalender und Links zu Aviasales und Google Flights.',
            ],
            [
              'Orte',
              'Die wichtigsten Sehenswürdigkeiten und Geheimtipps jeder Stadt, gefiltert nach Interessen-Chips.',
            ],
            ['Zu Tickalot', 'Ein Tippen schickt die Reise als Sehenswürdigkeiten- und Packliste an Tick-a-Lot.'],
            ['Einstellungen', 'Die Sprache der App: die des Telefons oder eine von 9.'],
            [
              'Werbung',
              'Ein Banner und eine Vollbildanzeige unter Android. Ein einmaliger Kauf von Werbung entfernen blendet sie aus.',
            ],
            [
              'Tripforge Pro',
              'Ein Kauf unter Android bringt unbegrenzte Suchen, um bis zu 30 Tage verschobene Daten, bis zu 50 gespeicherte Reisen und keine Werbung. Kostenlos gibt es zum Ausprobieren 3 Suchen im Monat mit weiter Verschiebung und 1 gespeicherte Reise.',
            ],
            [
              'Webseiten für die Suche',
              'Eine Startseite pro Sprache mit Suchformular, eigenem Titel, Vorschaubild und Daten für Suchmaschinen, jede in der Sitemap.',
            ],
            ['Dunkelmodus', 'App und Website folgen dem Design von Telefon oder Browser.'],
            [
              'Suche und gespeicherte Reisen wiederherstellen',
              'Fehlgeschlagene Suchen verbrauchen kein Tageskontingent. Wiederholen Sie die Anfrage oder verlassen Sie sie, um die Reservierung freizugeben. Das Löschen einer Reise erfordert Bestätigung; bei Speicherfehler bleibt sie erhalten.',
            ],
          ],
        },
      ],
    },
    'reddit-desk': {
      tagline: 'Entwirft Reddit-Kommentare zu einem Repo und tippt sie in Chrome.',
      lede: 'Eine Windows-App für die Taskleiste. Repo wählen, Finden drücken, und Claude Code entwirft für jeden passenden Thread einen Kommentar. Den Entwurf neben dem Thread lesen, dann Für mich posten drücken, und die App postet ihn. Oder Chrome mit dem Entwurf in der Zwischenablage öffnen.',
      links: [],
      groups: [
        {
          features: [
            ['Repo-Auswahl', 'Eine Liste jedes Git-Ordners unter der Wurzel.'],
            ['Subreddits', 'Claude liest das Repo und trägt passende Subs ein.'],
            ['Threads finden', 'Claude Code findet passende Threads und entwirft einen Kommentar.'],
            [
              'Protokoll',
              'Eine Leiste am unteren Rand protokolliert jeden Klick, jeden Schritt und jede Zeile von Claude, mit Uhrzeit und Ergebnis.',
            ],
            [
              'Warteschlange',
              'Die Threads stehen in einer Liste. Der Entwurf des gewählten Threads steht daneben, mit einem Hauptknopf.',
            ],
            ['Entwürfe', 'Der Text im Feld ist der Text, der gepostet wird. Jede Änderung speichert sich von selbst.'],
            [
              'Läufe und Fehler',
              'Jeder Lauf zeigt seinen Schritt, einen Balken und die Restzeit. Ein Fehler bietet seine Lösung als Knopf an.',
            ],
            ['Tasten', 'Jede Hauptaktion hat eine Taste, etwa Strg+Enter für den Hauptknopf.'],
            ['In Chrome öffnen', 'Chrome öffnet den Thread mit eingetipptem Kommentar, bereit zum Posten.'],
            ['Für mich posten', 'Die App tippt den Kommentar in ihr eigenes Chrome-Fenster und drückt Save.'],
            ['Beiträge-Tab', 'Entwirft Beiträge über die gewählten Repos in passenden Subs.'],
            ['Screenshots und Videos', 'Jeder Beitrag nennt Medien aus dem Screenshot-Ordner des Repos.'],
            ['Beitrag öffnen', 'Chrome öffnet die Einreichseite des Subs mit ausgefülltem Beitrag.'],
            ['Sperrrisiko', 'Eine Zeile bewertet den nächsten Beitrag, jede Karte ihren Sub.'],
            ['Tester-Beitrag', 'Ein Beitrag, der Tester für eine Android-App aus einer Liste sucht.'],
            ['In Archon', 'Der Reddit-Tab von Archon zeigt dieses Fenster in einem Rahmen.'],
            ['Hilfe', 'Der ?-Knopf erklärt die App, die Tasten, das Sperrrisiko und die Einrichtung.'],
            [
              'Updates',
              'Die App aktualisiert sich selbst von GitHub. Beim Start und einmal am Tag bietet sie Aktualisieren oder Später an und installiert nur signierte Builds.',
            ],
            ['Sprache', 'Die Einstellungen haben eine Sprachliste: die des Systems oder eine von 9.'],
            ['Erledigt-Liste', 'Jeder gepostete und übersprungene Thread mit Datum.'],
          ],
        },
      ],
    },
    songfactory: {
      tagline: 'Macht aus einem Songordner ein langes Loop-Video für YouTube und lädt es hoch.',
      lede: 'Songfactory fügt die Songs eines Themas über einem Loop-Hintergrund zusammen, schreibt Kapitel und Vorschaubild und lädt das Video nach Plan hoch. Claude schreibt den Text, ComfyUI kann den Hintergrund malen.',
      links: [],
      groups: [
        {
          features: [
            [
              'Audiowerkstatt',
              'Ausgewählte Songs im Desktopfenster bereinigen oder verbessern, mit 9 Sprachen und Schutz vor gleichen Ausgabenamen.',
            ],
            [
              'Kachel-Pipeline',
              'Zwölf Kacheln machen aus einem Thema ein YouTube-Video und ein Streaming-Release: Themen, Geschichten, Songtexte, Songs in Suno, Bereinigung, Video, Upload, Cover und Release. Jede läuft auch einzeln mit eigenen Einstellungen.',
            ],
            [
              'Songkatalog',
              'Jeder Suno-Song liegt in einem Ordner mit seinen Takes, dem Text und dem Cover. Ein Player spielt jeden Take. Die Songseite zeigt die Schritte Takes, Text, Cover und Video, Release und markiert den nächsten. Aufträge zeigen ihre Schritte und die Restzeit. MP3 Upscaler ist in Takes integriert: Stapelverarbeitung zur Wiederherstellung und Bereinigung, Mastering, Referenzabgleich, gleichmäßiges Tempo, Fortschritt und Stopp, FLAC- und MP3-Export und A/B-Player.',
            ],
            [
              'Alben und das Refrain-Video',
              'Ein Album hat seine Songs in Reihenfolge, eine Beschreibung und ein eigenes Cover. Das Video schneidet den Refrain jedes Songs aus und verbindet sie mit Überblendungen und Kapiteln.',
            ],
            [
              'Streaming-Release',
              'Die Songs gehen über den Distributor RUMEDIA zu Spotify, Yandex Music, VK und weiteren Diensten, als Alben oder Singles. Jeder bekommt ein Cover und erscheint unter dem Künstler seines Stils.',
            ],
            ['Video pro Song', 'Ein Loop-Video pro Song erstellen und auf Wunsch zu einem Video verbinden.'],
            ['Installieren und prüfen', 'Ein Skript installiert die Werkzeuge, eine Prüfung testet sie.'],
            [
              'Langes Video aus einer Playlist',
              'Die Songs eines Themenordners gehen mit Überblendung über einem Loop-Clip ineinander.',
            ],
            [
              'Bereinigung von KI-Artefakten',
              'Der Build nimmt Rauschen, metallischen Glanz und Brummen aus den Songs und behält die Originale.',
            ],
            [
              'Song verbessern',
              'Ein Befehl säubert jeden Song, holt das Band zurück, das ein verlustbehafteter Encoder abgeschnitten hat, und zeigt beide Spektrogramme.',
            ],
            ['Nahtlose Schleife', 'Der Clip läuft vor und zurück, so verschwindet der Sprung am Ende.'],
            [
              'Kapitel und Vorschaubild',
              'Die Beschreibung nennt jeden Song mit Startzeit, und ein Vorschaubild entsteht.',
            ],
            ['Geplanter Upload', 'Ein Befehl lädt mit KI-Kennzeichen und Veröffentlichungszeit hoch.'],
            ['Text von Claude', 'Claude schreibt Titel und Beschreibung für YouTube aus den Songs.'],
            ['Hintergrund aus ComfyUI', 'Ein Prompt in der Themendatei lässt ComfyUI den Hintergrund malen.'],
            [
              'Video mit ComfyStack und Bilder vom Roboter',
              'Die Clip-Kachel animiert das Cover mit LTX 2.3 in einem lokalen ComfyUI, macht es lippensynchron zu jedem Song, schließt die Schleife mit Wan 2.2 und skaliert es mit SeedVR2 auf 1080p. Ohne Cover malt ein Roboter eines in Gemini, Google Flow, Krea oder SeaArt.',
            ],
          ],
        },
      ],
    },
    'disk-reorg': {
      tagline: 'Sortiert, entdoppelt und archiviert Ordner nach Regeln.',
      lede: 'disk-reorg verschiebt Dateien in einen Quarantäneordner und überlässt jedes Löschen dem Besitzer. Ordner, Regeln und Schutzmuster bleiben in einer lokalen Konfiguration, außerhalb von git.',
      links: [],
      groups: [
        {
          features: [
            [
              'Ordnerbericht',
              'Ein Markdown-Bericht mit Anzahl, Größen, Jahren, Dateitypen und wahrscheinlichen Kopien.',
            ],
            [
              'Duplikate in Quarantäne',
              'Behält die am besten abgelegte Kopie jeder Datei und verschiebt den Rest in Quarantäne.',
            ],
            [
              'Entbehrliche Dateien',
              'Installer, Torrents und alte Tickets gehen nach Regel in Quarantäne. Schutzmuster bewahren wichtige Namen.',
            ],
            [
              'In Themenordner sortieren',
              'Dateien landen nach Regeln in Themenordnern, der Rest in einem Auffangordner.',
            ],
            [
              'Monatlicher Eingang',
              'Einträge in Downloads, die älter als 30 Tage sind, wandern in einen Ordner pro Monat.',
            ],
            [
              'Pläne, Verschiebungen und Rückgängig',
              'Ein Probelauf schreibt einen bearbeitbaren Plan, jede Verschiebung kommt ins Log, und Rückgängig holt sie zurück.',
            ],
          ],
        },
      ],
    },
  },
};

export default de;
