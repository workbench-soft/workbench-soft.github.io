import playback from './playback.json';
import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Direct folder browsing and playback':
    'USB-mapper åpnes gjennom filsystemet i Android, og libVLC blar i SMB-delingene. Den lagrede NAS-listen blir på enheten, utenfor Android-sikkerhetskopien. Treoppdateringen lagrer et eget øyeblikksbilde av åpne mappe-ID-er og fokus i enhetsinnstillingene (Android) eller lokal lagring (webOS og datamaskin). Bare disse grenene gjenåpnes, og utdaterte automatiske åpninger ignoreres. Hvis målet mangler i det bufrede treet, oppdateres listen én gang. Musikkvisningen på iPhone oppretter en midlertidig rad fra den aktive køen uten å endre biblioteket. Neste versjon begrenser identifikatorene for åpne mapper til valgt sti, slik at en forsinket filliste ikke åpner en lukket gren igjen.',
  'Compact lists':
    'Bare radene nær skjermen finnes, på Android med ListView og på siden med en virtuell liste. Et bytte gir disse radene ny høyde på stedet, så ingen bilder lastes på nytt. Raden i fokus, eller den første synlige, beholder plassen. På Android har kompakt visning 4 dp over og under filnavnet. På datamaskinen setter den virtuelle listen av 64 px per fil og 76 px til søkefeltet.',
  Queue:
    'Knappen på startskjermen trykker på køknappen i musikklinjen, så køen åpnes på én måte. Listen tegner bare rader nær skjermen, testet med 100 000 sanger. Når den lukkes, går fokus tilbake til knappen som ble brukt.',
  'Play next and Add to queue':
    'Hver sang i køen har et merke og sin egen identitet, så samme sang kan stå i køen to ganger. Den neste havner sist i den merkede gruppen etter sangen som spilles. Tilfeldig rekkefølge flytter bare sanger uten merke. Elementet i spilleren blir stående, så avspillingen starter ikke på nytt.',
  'List item context menus':
    'Android og den delte webOS-/skrivebordssiden bygger handlingene fra identiteten til den valgte raden, ikke fra elementet som spilles av. Avspilling, egenskaper og støttede handlinger for kopiering, kø og favoritter forblir knyttet til raden. Bare skrivebordsappen bruker den innebygde tjenesten til å vise den valgte filen i Explorer eller Finder.',
  Resume: 'Spilleren finner den lagrede posisjonen for den valgte filen.',
  ...playback.nb,
  'Subtitles and audio':
    'libVLC viser de innebygde sporene og undertekstfilene i mappen. Tekstundertekster leses som UTF-8, ellers som Windows-1251.',
  Controls:
    'Spilleren styrer hopp og fart i libVLC; en kømodul holder rekkefølge, tilfeldig avspilling og gjentakelse. Den egne lydbokspilleren har merkede hopp på ±5/10/30 sekunder, egne knapper for forrige/neste kapittel og handlinger for forrige/neste bok. Bytte av kapittel eller bok krever bekreftelse; tidshopp skjer umiddelbart. Android holder søk innenfor gjeldende kapittel og viser fremdriften for hele boka som skrivebeskyttet; den delte webOS-/skrivebordsspilleren bruker samme navigasjon. Android lagrer musikkens shuffle, gjentakelse og lydhastighet i SharedPreferences; lydbokkøer slår midlertidig av shuffle og gjentakelse uten å overskrive lagrede musikkmoduser. iOS lagrer shuffle, gjentakelse og bokhastighet i UserDefaults; webOS og skrivebord lagrer moduser, hastighet og lokalt volum i localStorage. Spillerens lokale volum er atskilt fra systemvolumet.',
  Updates:
    'Ved oppstart leser APK-en den nyeste utgivelsen på GitHub og laster ned en nyere APK. Android-installasjonen ber så om bekreftelse.',
  Ads: 'AdMob viser banneret på telefonen etter samtykkeskjemaet fra Google. Én sjekk skjuler det etter kjøp av Fjern reklame eller Pro, og TV-en viser ikke reklame.',
  Languages:
    'Tekstressursene i Android holder de 9 språkene. Språk-API-et i AppCompat bruker valget fra innstillingene eller språket på enheten.',
  'Touch on a phone':
    'Et lag for bevegelser over videoen gjør trykk og dra til hopp, søk, lysstyrke og volum. Fjernkontrollen på TV-en går forbi dette laget.',
  'Panel buttons':
    'Det valgte settet ligger i spillerinnstillingene på enheten. Spilleren bygger knapperaden fra det, og libVLC skalerer bildet. Android filtrerer det lagrede knappevalget; den felles webOS- og skrivebordssiden filtrerer kontrollene som er plassert på verktøylinjen. Menyen åpnes ved utløseren og lukkes uten å aktivere underliggende kontroller. Når filmkontrollene er skjult, kan du trykke OK på fjernkontrollen eller Enter for å sette filmen på pause eller fortsette. Tilbake-knappen vises sammen med kontrollene når filmen er satt på pause. Bruk den eller Tilbake på fjernkontrollen for å gå til listen.',
  'Sponsor skip':
    'Spilleren leser SponsorBlock-kapitlene i filen, eller spør SponsorBlock-API-et med en hash av video-ID-en. libVLC hopper så over hvert segment.',
  'Phone speaker':
    'Et stille lydspor som foretrekker den innebygde høyttaleren drar lyden fra libVLC med seg. En sjekk hvert sekund sender stum Bluetooth tilbake til høyttaleren.',
  Look: 'Enkle Android Views bygget i kode deler ett sett med farger, skrift og fokuspillen. I Lumière-logoen deler avspillingssymbolet hvitt lys i fargene fra appikonet.',
  'Music library':
    'En WorkManager-jobb går gjennom hver mappe og leser taggene med libVLC. Sangene havner i SQLite på enheten, utenfor Android-sikkerhetskopien.',
  'Music player':
    'En Media3-økt spiller sangene med libVLC uten video. Den tegner varselet og låseskjermen, og spillerlinjen følger den på hver skjerm. Android kombinerer lydfokus og opptaksmetadata, ikke lyd eller appidentitet. Talegjenkjenning med samme 16 kHz mono-format som den delte vekkeordlytteren er avhengig av lydfokus.',
  'MusicBrainz and YouTube':
    'MusicBrainz navngir sangene, artistene og albumene. yt-dlp kjører i Python gjennom Chaquopy og henter lyden fra YouTube, i APK-en fra GitHub.',
  Audiobooks:
    'Skanningen grupperer lydfiler til bøker ut fra OPF-metadata, tagger og mappenavn. Android BookScreen og den delte webOS-/skrivebordsspilleren viser omslag, kapittelliste og samlet fremdrift. Innebygde kapittelmarkører brukes når de finnes; ellers er hver lydfil et kapittel. Kapittellinjen søker bare innenfor gjeldende kapittel; fremdriften for hele boka er skrivebeskyttet. Bytte til forrige/neste kapittel eller bok krever bekreftelse, og lagrede posisjoner gjenopptas. På Android og Google TV oppdaterer kapittelmarkører som oppdages sent listen uten å starte avspillingen på nytt. På Android, Google TV, webOS og skrivebord spoles ikke boka tilbake når den eneste gjeldende kapittelraden velges. På Android, Google TV, LG webOS og datamaskiner åpnes lydbøker med en liste over forfattere. Alle bøker viser også titler med ukjent forfatter.',
  'Video library':
    'Skanningen lagrer bare stien til hver video i SQLite. En tolker leser serie, sesong og episode fra navnene, og Wikidata legger til andre navn. Telefonen leser og skriver filmdataene til LG-TV-en i en fil ved siden av filmene på NAS-en, over SMB med smbj.',
  'Find tabs':
    'Spillerlinjen sender en Android-lenke med artist og tittel til Guitar Upscale. Knappen vises bare når Android finner den appen.',
  'Google Play build':
    'En annen byggtype tar bort selvoppdateringen, full filtilgang og nettmodulen. Google Play oppdaterer den.',
  'Voice commands':
    'sherpa-onnx hører Hey Lumi på telefonen, og talegjenkjenningen i Android tar kommandoen. Et søk finner sangen, boken eller videoen, og talesyntese svarer.',
  'Online music':
    'Nettmodulen kjører yt-dlp i Python gjennom Chaquopy. MusicBrainz navngir sangene og YouTube gir lyden, i APK-en fra GitHub på en 64-bits telefon.',
  'Lumiere Pro':
    'Google Play Billing selger ett Pro-produkt, og appen spør Google Play ved hver oppstart. Én sjekk i appen åpner talefunksjonene og skjuler banneret.',
  'LG Magic Remote voice controls':
    'Spilleren leser diktert tekst fra søkefeltet og avbryter ventende forespørsler når sporet skifter.',
  'Desktop voice controls':
    'Med ditt samtykke gjør nettleseren tale om til tekst. Bare hovedrammen får tilgang til mikrofonen.',
  'LG webOS app':
    'En nettside i TypeScript spiller av med TV-ens egen spiller. En Node-tjeneste i den samme webOS-pakken leser USB-pinner og NAS-en over WebDAV og strømmer filene til siden.',
  'Optional library setup and NAS finder':
    'NasFind banker på port 445 over hele TV-ens /24-nett og spør NetBIOS om hvert navn. Etter innloggingen lister libVLC de delte mappene, og biblioteksmappene lagrer typen til hver mappe i SharedPreferences.',
  'Windows and Mac app':
    'Electron kjører webOS-siden og Node-tjenesten uendret. Siden lastes fra sin egen lumiere://-opprinnelse, og tjenesten viser hjemmemappen og diskene i stedet for USB-pinner.',
  'Windows notification area':
    'Windows-skrivebordsappen lar avspillingen fortsette når vinduet lukkes. Ikonet i systemstatusfeltet slår avspillingen av eller på, og menyen åpner vinduet eller avslutter appen.',
  'iPhone app':
    'iOS 17+-klienten er en innebygd SwiftUI- og AVFoundation-app. Den bruker sikkerhetsomfangede bokmerker for mapper, lagrer lokale avspillingsposisjoner, støtter lyd på låseskjermen og har lokaliserte talekommandoer samt valgfri Hey Lumi.',
  'Continue Watching':
    'Historikken bygges fra lagrede avspillingsposisjoner. Android Views og den felles siden for webOS og datamaskin bruker trekkspillet fra designsystemet. Den nyeste gruppen åpnes først. Et innholdsfilter viser en flat liste.',
  'Film look':
    'Et kornlag tegnet over videoen belaster ikke dekoderen, så HDR og maskinvaredekoding blir værende. På Android 12 og nyere gir spilleren filmens bildefrekvens til Surface.setFrameRate.',
  'Caught songs':
    'En mottaker i GitHub-APK-en sjekker at SongCatcher sendte fangsten, og lagrer den i liked-songs.db. En sang fra mappene peker på filen sin, en annen beholder YouTube-adressen.',
  'Titles of films, series and books':
    'Filmoppslaget henter russisk og engelsk tittel og år fra Wikidata. Én funksjon per app bygger linjen: Titles.label på Android, titleLine på webOS.',
  'Library scan':
    'Hver bibliotekmappe er en jobb med en fase. Én funksjon regner ut andelen som er ferdig og tiden som er igjen fra jobbene: ScanProgress.kt på Android og scan-progress.ts på webOS, med de samme testene. Mapper grupperes etter enhet, og 3 grupper kjører samtidig. Lumiere leser den valgte mappen og undermappene. Hvis en mappe ikke kan leses, beholdes de lagrede oppføringene.',
  'Play all and Shuffle all on a folder':
    'FolderPlay.kt på Android og folder-play.ts på webOS går gjennom mappen og hver mappe inni den, dybde først, i treets rekkefølge. Sanger går til musikkøen og videoer til videokøen, med stokking satt først.',
  'Breadcrumbs and one level up or down':
    'CrumbTrail.kt på Android og crumbs.ts på webOS velger hvilke brødsmuler som vises: hver av dem opp til 4, ellers den første, en ellipse og de to siste. Hver skjerm husker raden som får fokus når den går ett nivå opp.',
  'Lumiere as the default player':
    'OpenActivity på Android tar imot hver video- og musikkfil og gir lesetillatelsen videre til spilleren. På datamaskinen registrerer installasjonsprogrammet typene, og siden henter filen én gang fra /luna/opened og spiller den fra mappen dens. På Android ruller Lumiere til sangen i albumet eller i listen over artistens sanger. Hvis sangen mangler i biblioteket, viser Lumiere mappen under Enheter. For filer fra Filutforsker eller Finder åpner Lumiere alltid mappen under Enheter.',
  'Four home destinations and a content filter':
    'Hovedvisning og medietypefilter er uavhengige tilstander. Gjennomgang av enhetsmapper beholder treff og deres overordnede mapper; filteret gjelder også Spill alle og Tilfeldig avspilling. Velgerne for visning og medietype er separate, innrammede kontroller med 8 enheters avstand; fokus skilles fra valget. Filmer, serier, tegnefilmer, musikk og lydbøker sorteres først stigende etter navnet på skjermen. Hvert bibliotek husker sin egen sorteringsretning.',
  'Filter this list':
    'Android henter teksten fra listeadapteren, og den felles siden for webOS og datamaskin henter den fra raden. Begge beholder radene der teksten inneholder hvert ord du skriver, uavhengig av store og små bokstaver. Kontrollen går i korte bolker, så en lang liste fortsatt svarer. Når du velger et treff, kjøres handlingen til den opprinnelige raden. Søket i alle biblioteker er adskilt og leser den lokale indeksen.',
  'Headset seeking':
    'Neste og Forrige via Bluetooth eller systemet bytter sang én gang per trykk i musikk og spoler i lydbøker og filmer. Spol frem og tilbake spoler alltid. Den felles spoleregelen gjør mottatte retningskommandoer om til korte eller akselererende trinn, stopper gjentakelse ved slipp og lagrer fast trinnlengde i innstillingene. Velg Auto, 5, 10 eller 30 sekunder direkte under «Flere handlinger».',
};

export default features;
