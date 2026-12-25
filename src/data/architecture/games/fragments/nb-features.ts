import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Rooms by link':
    'Worker kobler hver romkode til sitt eget Durable Object. Et tilfeldig token i nettleseren står for spilleren, og rommet lagrer bare hashen.',
  'Kids mode':
    'Nettleserens talestemme leser hvert ord høyt. Barneordlisten knytter 80 ord til et bilde på hvert av de 9 språkene.',
  'Guess the drawing':
    'Romobjektet velger ordet og sjekker hvert gjett på serveren. Alarmer avslutter hver runde, og poengene følger farten på gjettet.',
  'Drawing telephone':
    'Rommet gir hver setning og hver tegning videre til neste spiller etter en tidtaker. Hver historie havner i rommets lagring til albumet.',
  'Clue duel':
    'Rommet deler ut et felles brett med 12 ord og 2 hemmelige ord per lag. Serveren teller egne ord og stjålne ord hver for seg.',
  'Drawing tools':
    'Lerretsmaleren gjør hvert strøk om til handlinger på et fast rutenett. Rommet sender dem til de andre spillerne hvert 80. ms, og angre fjerner den siste handlingen.',
  Languages:
    'Romappen har tekstene i 9 språkfiler, og ordlistene finnes på 9 språk. Astro bygger sidene på engelsk og russisk.',
  Ads: 'AdSense setter banneret på sidene på nettstedet. I appene viser AdMob-tillegget for Capacitor det etter samtykkeskjemaet der loven krever det.',
  'Android and iOS apps':
    'Capacitor pakker de bygde sidene inn i native apper som laster dem fra lokale filer. Appene åpner forbindelsene sine mot spillenes Worker.',
  'Party look':
    'Felles CSS setter nattlig glød, lyse pasteller og en farge per spill. Bevegelsen stopper med innstillingen for redusert bevegelse.',
  'Kinetic first-run choices':
    'Oppstartsvalget åpner øving, kampanje eller et privat redigerbart verksted. Direkte lenker hopper over valget; mislykket opprettelse bevarer forrige design. Menyen vises når grensesnittspråket er lastet. Kampanjer og utfordringer laster oppdragsdata når de åpnes.',
  'Kinetic sound mixer':
    'Hver av de fem kampanjene har sin egen spilleliste fra 48 innspillinger. Menyen og det frie verkstedet beholder spillelistene sine. Noteknappen og glidebryteren demper eller justerer musikken.',
  'Kinetic friction clutches':
    'Fysikkmotoren begrenser overført dreiemoment per rem ved koblingsakselen. Overbelastning tillater sluring, og frakobling fjerner koblingen.',
  'Kinetic mechanical parts':
    'Kollisjonsformene i Planck definerer åpningene, og leddene begrenser bevegelsen til fjærbufferne.',
  'Kinetic saved part groups':
    'Tegningen lagrer gruppene sammen med deler og koblinger. Gruppeendringer inngår i historikken i det delte rommet.',
  'Kinetic 2D and 3D worlds':
    'Menyen oppretter en tegning i valgt romtype. Merkene leser oppdragsdata eller aktiv tegning; kopierings-API-et bruker riktig skjemaversjon. Aksehåndtakene projiserer pekerstrålen på én verdensakse og gjenbruker validert flytting og angre. En nedtelling med faste simuleringstrinn styrer romlige tidsreleer; øyeblikksbilde v3 gjenoppretter gjenværende trinn. SET/RESET-låsen gjenbruker det lagrede aktivitetsflagget og SET-kilden. Pulsknappen lagrer gjenværende trinn i delens bryterbyte. Kontaktlasten fra Rapier bestemmer friksjonen på den orienterte båndflaten. Øyeblikksbildet lagrer registerets neste verdi sammen med den gjeldende utgangen. Øyeblikksbilde v4 gjenoppretter klokkefasen og kretsminnet. Signaler styrer vinkelhastigheten til støttede motorer rundt deres lokale aksel. Kontaktfilteret i Rapier følger den merkede hylleflaten. Stråler fra Rapier oppdaterer de optiske mottakerne for neste kretstrinn. Signalstyrte rotorer bruker dreiemomentgrensen i rotasjonsleddet. Romlige overføringer kontrollerer at akslene er parallelle og i samme plan, og overfører dreiemoment etter forholdet mellom radiene.',
  'Kinetic on a phone':
    'Editoren beregner panelene ut fra plassen rundt brettet, så stripen, målene og knappene aldri dekker hverandre. En ekstra finger eller en rotert telefon avbryter en uferdig flytting uten å legge den i historikken.',
};

export default features;
