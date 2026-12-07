import type { Arch } from '../../types';

const design: Arch['design'] = {
  scale: [
    'Én APK for Android-telefoner og Google TV, én person per installasjon. Bibliotekene indekseres på enheten.',
    'Videoskanningen leser bare navn, uten å lese tagger, så en stor deling indekseres uten å åpne hver fil.',
    'To ABI-er leveres, armeabi-v7a og arm64-v8a, for å holde APK-en med libVLC liten.',
  ],
  data: [
    'SQLite på enheten: positions.db, library.db, books.db, book-places.db og videos.db.',
    'positions.db nøkler en rad på URI-en uten NAS-innloggingen, og en USB-fil også på navn og størrelse.',
    'Android-sikkerhetskopien tar med posisjoner og bokplasser, men ikke nas.xml og databasene med NAS-innlogging.',
  ],
  interfaces: [
    'libVLC leser file://, content:// og smb://. En Media3 MediaSessionService gir varselet, låseskjermen og Bluetooth-knappene.',
    'Tale bruker SpeechRecognizer på enheten, og sherpa-onnx fanger vekkefrasen Hey Lumi. Guitar Upscale åpnes med en Android VIEW-lenke.',
    'Nettmodulen kaller MusicBrainz og Wikidata, og YouTube via yt-dlp, bare i GitHub-APK-en.',
  ],
  reliability: [
    'Spilleren lagrer posisjonen hvert 5. sekund, ved pause, stopp og avslutning, så et krasj koster sekunder.',
    'ScanWorker kjører på WorkManager for en ny mappe, ved oppstart og daglig på Wi-Fi, og oppslagene går sakte på én arbeidstråd.',
    'En Bluetooth-enhet som ikke spiller noe, sender lyden tilbake til høyttaleren.',
  ],
  security: [
    'Ingen konto og ingen egen server. Navn og tagger blir på enheten.',
    'NAS-lista med passord ligger i nas.xml, som Android-sikkerhetskopien utelater.',
    'SponsorBlock får bare et hash-prefiks av YouTube-id-en. Vekkemikrofonen kjører som en forgrunnstjeneste.',
  ],
  performance: [
    'libVLC spiller hver fil direkte, og en Media3-spiller pakker den inn for lyd, så én motor tjener video og musikk.',
    'LoudnessGate gir nøkkelordmodellen bare høye rammer og halve sekundet før dem, så et stille rom hopper over den.',
    'Omslag dekodes i sin egen størrelse med hurtigbuffer, og ordindeksen lister hvert ord én gang med bøkene sine.',
  ],
  operations: [
    'Et push til main starter Checks og Release side om side. Release signerer APK-en og publiserer den når Checks består.',
    'Hver bygge-runner beholder sin Gradle-tilstand, så Gradle bygger bare det som er endret. Utgivelseslista beholder de 3 nyeste.',
    'APK-en oppdaterer seg fra GitHub Releases ved oppstart. Play-pakken utelater oppdateringsmodulen og nettmodulen.',
  ],
  tradeoffs: [
    'Native Kotlin med vanlige Views i stedet for Expo, fordi spilleren er en libVLC-visning styrt av fjernkontrolltaster og fokus.',
    'libVLC uendret i stedet for Media3 ExoPlayer, for MKV-spor, SMB-bla og Windows-1251-undertekster, mot en LGPL-merknad og en stor APK.',
    'SMB via libVLC i stedet for et eget bibliotek, uten ekstra avhengighet, men en NAS-liste gir ingen filstørrelse.',
    'Ett Pro-kjøp i stedet for et abonnement per app, så én sjekk, Entitled.pro(), styrer hver skjerm.',
  ],
};

export default design;
