import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Camera map':
    'Nattbygget gjør de tidsstyrte grensene for hvert kamera om til vinduer for de neste 35 dagene. Nettleseren velger vinduet for minuttet nå.',
  'Search and filter':
    'Siden bygger en indeks over forsteder fra kamerafilen og søker i den i nettleseren. Ingen server er med.',
  'Camera types':
    'Hvert kamera har typen sin fra kildelisten. Nettleseren husker valget, og Android-appen varsler bare om typene på kartet.',
  'Follow me':
    'Siden dreier kartet etter GPS-kursen mens personen beveger seg. MapLibre dreier gateflisene med sin egen vinkel, så navnene står rett.',
  'Camera details':
    'Vinduet leser kamerafilen som følger med siden. Hver kilde i typelisten har lenken til sin offisielle side.',
  'Offline map':
    'En service worker holder siden, kamerafilen og opptil 500 kartfliser på enheten. Et nettmanifest lar nettleseren installere den som en app.',
  'Light and dark theme': 'Temaet virker før siden tegnes. En vektorstil gir det mørke kartet lyse veier i koden.',
  Languages:
    'i18next holder 9 kataloger for kartet og appskjermene. Android-varsler henter teksten fra Android-strengfilene.',
  'Site pages and ads':
    'Next.js skriver en statisk side per delstat, forstad og kamera ved bygging. AdSense fyller banneret på nettsiden.',
  'Speed badge':
    'Kotlin-kode kobler GPS-posisjonen til veiene i OpenStreetMap og grensene deres. Aktivitetsmeldingene fra Android og formen på jernbane og rullebaner skiller bil fra tog eller fly.',
  'Camera warnings':
    'En Kotlin-tjeneste ser etter kameraer foran på kursen og snakker omtrent 20 sekunder før. Veiformene ved kameraet viser hvilken side det står på.',
  'Camera alerts stay ready':
    'Aktivitetsmeldingene fra Android og et gjerde på 300 m rundt siste parkering starter kjøretjenesten. En gjennomsiktig skjerm starter den igjen etter omstart eller oppdatering.',
  'Over the limit':
    'Fartsgrensene kommer fra OpenStreetMap via Overpass og blir på telefonen i 60 dager. En Kotlin-sjekk snakker etter 5 sekunder over grensen.',
  'School zones':
    'De tidsstyrte grensene i OpenStreetMap gir tidene for sonen. En liste over de publiserte skoleterminene i NSW inne i appen gir skoledagene.',
  'Loud warnings':
    'Hver lyd spilles som alarm i den innebygde høyttaleren, og appen skrur opp volumet til ordene er ferdige. Bryterne i Innstillinger gir utgangen tilbake.',
  'Quiet over music':
    'Før hver melding spør appen Android eller iOS om en annen app spiller lyd. En felles regel i Kotlin og Swift slipper så gjennom alt, bare ekte fotobokser eller ingenting.',
  'Streets in the recorded voice':
    'PC-en leser hver navngitte vei i Australia og New Zealand med edge-tts og legger opptakene i Cloudflare R2. Telefonen henter opptakene av gatene rundt seg og holder dem i hurtigbufferen.',
  "Author's voice":
    'En åpen talemodell på en PC laget varselordene av utviklerens egen stemme. Opptakene ligger i appen, og Pro låser dem opp.',
  'Trip log':
    'Kotlin-tjenester tar opp hver kjøretur og gåtur med farten ved hvert kamera. Turene blir i appens private lagring i 400 dager.',
  'Trip line by limit':
    'Hvert lagret punkt holder farten og OpenStreetMap-grensen for veien. Kartet farger hver del av linjen ut fra de to.',
  'Trip stats':
    'Appen regner ut tallene på telefonen fra punktene i turen. En strekning under 20 km/t i 3 minutter eller mer teller som kø.',
  'Share a trip':
    'Appen sender en tynnet rute til en Cloudflare Worker, som lagrer den i KV under sin egen id. Slutt å dele sletter den der.',
  Distance: 'Sifrene leser totalene kjøretjenesten lagrer på telefonen. Ingen server er med.',
  'Turn by turn routes':
    'Valhalla tar tiden mellom hvert par av stopp, og appen prøver hver rekkefølge. TomTom velger veier rundt trafikken, og et navigasjonsbibliotek fra MapLibre følger bilen.',
  'Route options':
    'Avkrysningene sender gange eller unngå bomvei til rutetjenestene. Favoritter blir på telefonen, og Hey Spot kjenner dem igjen på navnet.',
  'Hey Spot':
    'sherpa-onnx hører vekkeordene på telefonen uten nett. Talegjenkjenningen i Android hører resten, og Photon finner stedene.',
  'Hey Spot, what street am I on?':
    'Appen leser navnet og grensen til OpenStreetMap-veien under bilen. Talesyntesen på telefonen sier dem.',
  'Screen stays on':
    'Android-vinduet til appen ber systemet holde skjermen på. Det slutter når appen går i bakgrunnen.',
  'Self-update':
    'GitHub-bygget spør GitHub Releases etter en nyere APK og gir den til Android-installasjonen. Google Play-bygget har ikke oppdateringskoden.',
  'SpotTheCam Pro':
    'Én tabell på siden setter gratisgrensene, og en teller på telefonen lagrer bruken uten server. Kotlin-koden teller hver kjøretur som starter av seg selv, så grensen gjelder også med appen lukket. Google Play Billing selger Pro.',
  'Same app on the iPhone':
    'Capacitor pakker den samme siden for iOS. Swift-versjoner av Kotlin-koden for kjøring og ruter gjør det native arbeidet, og StoreKit 2 selger Pro.',
  'Recoverable map actions':
    'Adresseresultater knyttes til det aktive kartpunktet. Favoritthandlinger beholder data for nytt forsøk; stedsforslag har tilgjengelig valgstatus.',
};

export default features;
