import type { Arch } from '../../types';

const core: Arch['features'] = {
  'Daily reminder':
    'expo-notifications holder enkeltpåminnelser for de neste 7 dagene, planlagt fra indeksen av bakgrunnsjobben. En utenlandstur den dagen velger året.',
  Memories:
    'En spørring mot en tabell med antall bilder per dag finner hvert år med bilder på denne datoen. Utløsere holder tabellen oppdatert, så filradene blir ikke lest.',
  Trips:
    'Appen skjærer ut rekker av dager i utlandet fra tallene per dag. Turlenken åpner bildene fra første til siste dag. Legg til et tidligere bosted og datoene under Innstillinger, Hjem. Memories bruker dette bostedet til å finne turer i den perioden. Appen søker i den lokale stedsdatabasen og bruker bostedet som gjelder på fotodatoen. Telefoner med samme NAS-galleri deler innstillingene via WebDAV.',
  Photos:
    'FlashList tegner rutene på skjermen og én skjerm fram. Hver rute viser det lille EXIF-miniatyrbildet fra hurtiglageret på telefonen.',
  'Filter by place':
    'Stedssøket leser land og steder fra tallene per dag. Valgene blir én betingelse til i hver galleri-spørring.',
  'Camera and drone shots':
    'EXIF-modellen eller filnavnet avgjør under synkroniseringen om det er telefon, kamera eller drone. Indeksen lagrer svaret per fil.',
  'Tile size': 'En håndterer for knipegesten setter 1 til 6 ruter per rad. Én lagret verdi styrer hvert rutenett.',
  'Send many photos at once':
    'Appen kopierer valgene til hurtiglageret sitt, 3 om gangen. En liten innebygd modul gir dem til delingsarket i systemet på én gang.',
  'Share an album by link':
    'Appen skriver en albumfil til NAS-en over WebDAV. En Node-server på NAS-en viser den gjennom Tailscale Funnel, med forhåndsvisninger laget av sharp.',
  'Memories in the browser':
    'En Node-server på NAS-en leverer nettversjonen og sender WebDAV videre på samme adresse. Tailscale Serve holder den inne i tailnettet.',
  Organize:
    'Hvert kort kjører én jobb: kamerasorteringen, opplastingen eller frigjøringen. Mappereglene i Rust planlegger mappe og navn før en fil flyttes. På Android hindrer en felles skrivekø at sortering og overføring endrer de samme filene samtidig. Kortene viser målt fremdrift for trinnet eller en ubestemt indikator, og beholder resultatet. Stopp kutter åpne lesinger med en gang, og en endring som alt er sendt til NAS-en, fullføres i bakgrunnen. Når NAS-en slutter å svare, settes jobben på pause ved filen den er på.',
  'Synced photos stay for a chosen time':
    'Indeksen noterer når hver opplasting ble ferdig. Når den valgte tiden er over, sjekker en bakgrunnsjobb kopien på NAS-en på nytt og sletter først da filen på telefonen.',
  'Import from Google Photos':
    'Picker API i Google Foto viser bare det personen velger. Appen laster dem ned til kameramappen, og opplastingen tar dem videre.',
  'Sort picked photos on the NAS':
    'Mappereglene i Rust planlegger ny mappe og nytt navn per fil. En WebDAV MOVE legger den dit, og indeksen på telefonen følger straks etter. I gjennomgangen vises gammel bane i rødt og ny bane i grønt. Mens sorteringen går, viser Organize-overskriften kildemappene. Når du sorterer en måned, samles mapper som 2025/5 og 2025/05 i 2025/05. Når du sorterer gamle reiseeksporter, samles byer og samlinger i én reisemappe. Nummererte albumkopier slås sammen.',
  Viewer:
    'expo-image viser det fulle bildet over miniatyren i hurtiglageret. expo-video strømmer videoer fra NAS-en med områdeforespørsler.',
  'Connect to the NAS':
    'Et mDNS-søk lister enhetene på Wi-Fi, og en sonde finner WebDAV-porten. Innloggingen blir liggende i den sikre lagringen på telefonen.',
  'Photos away from home':
    'En sonde mot hjemmeadressen går ved oppstart og ved hvert nettbytte. Uten svar går appen over til Tailscale-adressen.',
  'Sync progress':
    'Banneret leser synkroniseringen slik den står på telefonen nå. NAS-delen kommer fra en statusfil som indekseren skriver hvert minutt.',
  'Mobile data':
    'Én sjekk vokter hver NAS-jobb på mobildata. Det lagrede svaret lar jobben gå eller får den til å vente på Wi-Fi.',
  'Index from the NAS':
    'En Node-container på NAS-en leser filhodene fra sin egen disk og skriver en indeksfil ved siden av bildene. Telefonen laster den ned og fletter inn radene den mangler.',
  'Move the index to a new phone':
    'SQLite kopierer NAS-delen av indeksen til én fil for delingsarket. Den nye telefonen kobler til filen og kopierer radene inn.',
  Language:
    'i18next holder de 9 katalogene, og expo-localization leser telefonspråket. Et valg i Innstillinger går foran og planlegger påminnelsene på nytt.',
  Theme:
    'Én palett holder et lyst og et mørkt sett farger. Skjermene leser den gjennom en hook som følger telefonen eller det lagrede valget.',
  'Ads and remove ads':
    'Google Mobile Ads viser AdMob-bannerne og fullskjermannonsen etter samtykke. expo-iap selger Fjern annonser gjennom Google Play.',
};

export default core;
