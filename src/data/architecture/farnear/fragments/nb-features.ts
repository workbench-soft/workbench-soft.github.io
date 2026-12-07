import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Install Farnear':
    'Siden beholder nettleserens installasjonshendelse før språket lastes. Et klikk åpner bekreftelsen som kan brukes én gang; manifestet åpner forsiden med nettleserens lagrede data.',
  'Calls through a link':
    'Slutten av lenken bærer romnøkkelen, så Workeren ser bare forseglede meldinger. WebRTC kobler så opptil 4 enheter i et nett.',
  'Recover a dropped call':
    'Etter et brudd sender én side et tilbud om ICE-omstart, opptil 3 ganger. En kø per motpart hindrer at et gammelt svar vinner.',
  'Return to a call':
    'Nettleseren husker den åpne samtalen i 30 minutter, så lenken går inn igjen av seg selv. En Web Lock per rom lar en nyere fane ta over samtalen.',
  'Relay for blocked networks':
    'Workeren gir hver nettleser kortvarige TURN-innstillinger over sin socket. ICE prøver direkte veier først og går så over til et relé.',
  'Share the call link':
    'Invitasjonspanelet lager et utkast for Gmail, WhatsApp eller Telegram på appspråket. Andre apper åpner delingsarket i systemet.',
  'Join with a room code':
    'Koden er en hash av romnøkkelen. En enhet i rommet svarer med et CPace-håndtrykk i en Nostr-lobby, så et relé som ser på, kan ikke lese lenken.',
  'Saved rooms':
    'En romlenke ligger i nettleserlageret under et navn, og ingen server har listen. Den samme nøkkelen åpner det samme rommet hver gang.',
  Board:
    'Rene moduler holder strekene og de slettede strekene som 2 mengder og sender dem over WebRTC-datakanaler. Et lerret tegner dem utenfor React.',
  'Share an image or video':
    'Filen går i biter over sin egen datakanal til hver person. Avspilling, pause og hopp fra den som deler går over kontrollkanalen.',
  'Music on the board':
    'Hver enhet leser bitraten med music-metadata og regner én FFT per kolonne av den dekodede fila. Fila går over tavlas filkanal som en video, og den delte spilleren bruker videosynkroniseringen.',
  Lessons:
    'Eierens enhet sender låsen, tiden som er igjen og zoomen over kontrollkanalen. Tavlen holder strekene for hver side, og lysbildene venter i IndexedDB.',
  'Lesson tasks':
    'Spørsmålet og svarene går over kontrollkanalen. Skriveboka til hver elev er en egen tavle bare læreren får, og et ord eller stempel som dras, sendes som en nyere kopi.',
  'Contacts and ringing':
    'Ringingen er et web-push forseglet for den andre enheten og sendt gjennom Workeren. Android-appen tar imot det gjennom Google Play-tjenester, uten Firebase.',
  'Ads and remove ads':
    'AdMob viser Android-banneret og annonsen etter en samtale. Play Billing selger fjerningen, og romsiden laster ikke noe annonseskript.',
  'Farnear Pro':
    'Play Billing selger Pro i Android-appen, og nettlesere får verktøyene gratis. En enhet med Pro sier fra i sin forseglede hilsen, og rommet åpner tavlen.',
  'Android app':
    'Et Kotlin-skall med WebView laster det levende nettstedet og gir det kamera og mikrofon. CI signerer hver APK og legger den i en offentlig GitHub-utgivelse.',
  'iPhone app':
    'Capacitor laster det levende nettstedet, og Swift-tvillinger av Kotlin-delene legger til StoreKit, AdMob og delingsarket. Koden venter på sitt første bygg.',
  Languages: 'i18next holder de 9 katalogene, og et valg bytter hver skjerm med en gang. Valget blir på enheten.',
  'App icon':
    'Én SVG er kilden til favikonet, nettikonene og størrelsene for Android-oppstarteren. Android får i tillegg et adaptivt ikon og et temaikon.',
  'Call stage':
    'En scenemodul velger den store flisen og stripen ut fra festing og delt skjerm. Hver enhet måler stemmene selv for taleringen.',
  'Share a screen':
    'Hver tilkobling holder av en ledig videoplass fra start, så en delt skjerm trenger ikke et nytt tilbud. Tavlen tegner oppå.',
  'Take a photo':
    'modern-screenshot fanger den synlige samtalen som PNG, med video og tavle. Android-appen lagrer den i Nedlastinger, og bildet holdes unna serverne.',
  'Your name':
    'Navnet blir i nettleserlageret og går til de andre i den forseglede hilsenen. En endring vises fra neste samtale.',
  'Video background':
    'MediaPipe finner personen på enheten, og et lerret tegner personen over en uskarphet eller et bilde. Lerretssporet erstatter kameraet før det sendes.',
  'Call transcript and summary':
    'Én enhet kjører Whisper i nettleseren, på WebGPU der det går. Linjene går til de andre over en datakanal og blir i IndexedDB. Den innebygde oppsummereren i Chrome skriver sammendraget.',
  'Recover stalled media':
    'En helsesjekk leser innkommende byte og bilder for hvert spor hvert 3. sekund. Et stopp på 15 sekunder starter en ICE-reparasjon og så en ny oppbygging av paret.',
  'Shared call titles':
    'Tittelen går i den forseglede signaleringen med en versjonsteller. Den nyeste versjonen vinner på hver enhet, og Workeren kan ikke lese den.',
  'Shared documents on the board':
    'PDF.js maler en PDF-side og en PowerPoint-gjengiver maler et lysbilde på enheten. Sidebytter og fjerning går over kontrollkanalen.',
  'Board text':
    'En tekst er en tavlelinje med ord og ett punkt, så den synkroniseres, viskes ut og angres som blekk. Skrifthøyden er en andel av tavlehøyden, så den holder plassen ved all zoom.',
  'Board stamps':
    'Et stempel er en tavlestrek med ett punkt og en type, så det synkroniseres, viskes ut og angres som blekk. Størrelsen er en andel av tavlehøyden.',
  'Board pages':
    'En tom tavle bruker side-id-en blank, og hver sidemelding har den høyeste siden, så en som kommer sent får vite antallet. Strekene husker siden sin som på lysbilder.',
  Colouring:
    'Bildene er lukkede SVG-baner tegnet for Farnear. Bildet på hver side og fargen på hvert felt går over kontrollkanalen, siste skriving vinner.',
  'Noughts and crosses':
    'Hvert trekk har nummeret sitt, så et trekk utenfor tur eller i en opptatt rute faller bort på hver enhet. Spilltilstanden går til hver som åpner en kanal.',
  'YouTube together':
    'YouTube IFrame Player API lastes først når noen deler en lenke, fra verten uten informasjonskapsler. Spill av, pause og hopp går ut som én tilstand, den siste vinner.',
  'Contacts and rooms':
    'Kontakter og rom deler én lagret liste i nettleseren, hver oppføring med sin type. Et kontaktnavn blir på enheten, og en romtittel synkroniseres.',
  'Search and share preview':
    'Et Vite-tillegg gjengir forsiden på hvert av de 9 språkene ved bygging. Et annet skriver nettstedskartet, og hver side har sine forhåndsvisningstagger.',
  'Messages in a call':
    'En linje går forseglet over romsignaleringen, atskilt fra videoveien. Hver enhet holder den i IndexedDB og bytter manglende linjer ved neste samtale.',
  'Reactions and raised hands':
    'Hver reaksjon går som en forseglet melding over rommets signalering, høyst 3 i sekundet. En hånd i været følger deltakerstatusen som listen gjentar hvert 5. sekund, så de som kommer sent ser den. CSS-keyframes tegner stigningen og glimtene.',
  'Button hints':
    'Én felles modul viser boblen etter en hover eller et langt trykk. Et langt trykk viser navnet og trykker ikke på knappen.',
  'Close Farnear and take back its permissions':
    'Siden avslutter samtalen og ringingen og ber Android-skallet gi fra seg tillatelsene og lukke seg. En nettleser får stegene for å nullstille dem for hånd.',
  'Recovering an invitation':
    'Søket etter romkode beholder avbruddstilstanden og ignorerer sene svar. Hvis kopiering eller deling mislykkes, blir hele invitasjonen værende i et tekstfelt der den kan velges.',
};

export default features;
