import type { Arch } from '../../types';

const advanced: Arch['features'] = {
  'Memories Pro':
    'expo-iap selger produktet gjennom Google Play og App Store. Én modul sjekker kjøpet før hver låst funksjon åpner. En teller på telefonen lagrer de 5 gratis søkene i kalendermåneden, og personlisten merker de 3 personene med flest bilder som gratis.',
  'Desktop sorter':
    'En Tauri-app med Rust-backend sorterer en mappe på datamaskinen. Den bruker samme crate for mapperegler som telefonen.',
  Archive:
    'Månedslisten leser antall bilder per dag, som utløsere holder oppdatert. Et trykk henter filene i måneden etter opptakstid.',
  'Trip list and places map':
    'Turlisten slår sammen utenlandsturer og bilturer i landet fra tallene per dag. Leaflet i en WebView tegner kartet fra antall bilder per liten rute. Utenlandsturer vises på egne kort for hvert land, også når datoene overlapper.',
  People:
    'En Rust-motor på NAS-en grupperer ansikter med YuNet og SFace. Telefonen laster ned resultatet og skriver navn og sammenslåinger tilbake til NAS-en. NAS-en undersøker utvalgte videobilder og publiserer en egen likhetspoengsum for ansiktsgruppen. Appen lagrer flere rettelser i én WebDAV-skriving. Juster sikkerhetsgrensen, hold inne for å velge et område, og bruk rullefeltet til å hoppe i lange lister. Rammene gir litt plass rundt hvert ansikt. Miniatyrbildene viser lagrede navn med liten skrift. Én innstilling viser eller skjuler rammene i begge visninger. Trykk på en ramme og bekreft for å fjerne en feil tilknytning.',
  'Journal about a person':
    'Hver person har en JSON-fil på NAS-en, skrevet med If-Match så to apper kan legge til notater. Valgte medier lastes opp ved siden av, dagens bilder kommer fra ansiktsgruppene, og en Cloudflare Worker skriver om notater fra Google-dokumentet og sender endringer fra appen tilbake.',
  'Search by what a photo shows':
    'Ansiktsmotoren på NAS-en kjører hvert bilde gjennom CLIP og beholder de beste av 362 merkelapper. Telefonen laster dem ned og kobler dem med ansikter og steder.',
  'Event folders in any file browser':
    'En Node-container på NAS-en leser hver natt taggene i mappenavnene og lager symbolske lenker til dem. Samba følger lenkene, så en SMB-klient ser vanlige mapper.',
  'Indexing progress page':
    'Ansiktsmotoren og indekseren skriver statusfiler på NAS-en. En Node-server gjør dem til en levende side med hendelser fra serveren.',
  'Albums about a person':
    'Albumfilen holder personen, fødselsdatoen og notatene. Albumserveren på NAS-en ordner bildene etter leveår.',
  'Turn a photo':
    'Ansiktsmotoren prøver hvert bilde dreid 90, 180 og 270 grader. Telefonen setter EXIF-retningen og bytter filen på NAS-en etter en sjekk.',
  'Edit a photo':
    'Konva kjører redigereren inne i en Expo DOM-komponent. Lagre kopi skriver en JPEG til telefonen og NAS-en, og Lagre erstatter filen etter en bytesammenligning.',
  'Draw a new picture':
    'Den samme Konva-redigereren åpner på et blankt ark. Lagre skriver tegningen til telefonen og NAS-en etter opplastingsreglene.',
  'Photos on the phone':
    'En lokal Expo-modul i Kotlin leser kameramappen gjennom en engangstillatelse. Filene havner i samme indeks som NAS-filene.',
  Settings:
    'Små verdier ligger i nøkkel og verdi-lageret til expo-sqlite og lastes ved oppstart. NAS-passordet ligger i den sikre lagringen.',
  'Duplicates on the NAS':
    'Indeksen grupperer NAS-filer etter opptakstid og størrelse. Den valgfrie NAS-indeksereren sjekker innholdet med SHA-256. Appen sammenligner filene bytevis over WebDAV når indeksereren er utilgjengelig.',
  Updates:
    'En delt oppdateringspakke leser siste GitHub-utgivelse og åpner Android-installasjonen. Google Play-versjonen bytter den ut med tomme erstatninger.',
  'Light, blur and fonts':
    'Konva-filtre bruker fargeglidebryterne og deretter en uskarphet rundt en ellipse eller en stripe. Hver bildetekst beholder sin skriftfamilie.',
  'On the iPhone':
    'Filer for iOS bytter Android-modulene mot versjoner for bildebiblioteket, URLSession og App Store. Mappereglene kjører som et Rust-XCFramework gjennom Swift.',
  'Keep selected phone copies during cleanup':
    'Valg av verifiserte filbaner holdes adskilt fra NAS-forhåndsvisningen. Bekreftelse sender bare valgte baner til den eksisterende sluttkontrollen og sikker fjerning.',
  'Recover public album media':
    'Nettleseren følger den aktive medieforespørselen og gjenoppretter fokus ved lukking. Utdaterte svar ignoreres; nytt forsøk og nedlasting er eksplisitte handlinger.',
};

export default advanced;
