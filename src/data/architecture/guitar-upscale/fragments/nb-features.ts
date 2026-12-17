import type { Arch } from '../../types';

const features: Arch['features'] = {
  Fretboard:
    'Konva tegner gripebrettet på et lerret ut fra skalaen og stemmingen i innstillingene. Et trykk sender tonen på bussen, og smplr spiller den.',
  'Scale, tuning and capo':
    'Skalaene og stemmingene er faste data i appen. Et valg går til Redux, og gripebrettet og grepene bygges på nytt.',
  Tuner:
    'Biblioteket pitchy leser tonehøyden fra mikrofonen rett i nettleseren. Appen gjetter stemmingen ut fra løse strenger, og Konva tegner skiven.',
  Chords:
    'En gruppe på opptil 4 Web Workers finner grepene for gripebrettet og kapoen. Panelet fylles én akkordtype om gangen.',
  Strumming:
    'Hver akkordknapp som holdes inne spiller det valgte mønsteret på klokken i Worker. Egne mønstre blir lagret i nettleseren.',
  'Song list':
    'Innebygde sanger er Guitar Pro-filer i Cloudflare KV og blir JSON ved bygging. Dine sanger blir i nettleseren, og listen viser skalaen til hver sang.',
  'Voice search':
    'I nettleseren hører Speech API ordene, og Android-appen bruker talefunksjonen på telefonen. Deretter spiller appen sangen fra listen eller søker på sangsidene.',
  'Hey Guitar':
    'På Android hører en nøkkelordmodell fra sherpa-onnx hentet fra KeepPad frasen uten nett. I nettleseren lytter talefunksjonen mens siden er åpen. Etter aktiveringsfrasen sender talegjenkjenningen ordene til søk når den hører «stop».',
  'MIDI recording':
    'En opptaker lytter på bussen og lagrer hver tone etter klokkens tick. Toner appen spiller selv har et merke, så opptaket hopper over dem. Den egne gitarknappen starter den eksisterende akkordopptaksflyten via mikrofonen direkte.',
  Looper:
    'Hver av opptil 8 kanaler tar opp fra bussen på klokken i Worker. Loopene rundes av til hele takter og spiller i takt.',
  Quantize:
    'Én lengde i innstillingene setter rutenettet i piano roll. Opptakerne flytter hver tone til rutenettet med en gang den kommer inn.',
  'Piano roll':
    'Piano roll redigerer den delte tonelinjen på stedet, med angre per spor. Konva tegner tonene, og en worker gjetter sangdelene når filen mangler dem.',
  'Tab view':
    'En layoutmodul gjør tonene i ett spor om til bånd på strenger. Konva tegner taktene og følger den delte spilleposisjonen.',
  'Chord sheet':
    'Worker henter tekstene fra sider for akkorder og tekster fordi de stenger kall fra nettleseren. Appen flytter akkordene til sangens toneart og legger hver linje på riktig tid. For kjente studioinnspillinger kontrollerer serveren artist, tittel, album, varighet og tidsmerker før det vanlige søket. Klienten oppdaterer eldre automatisk hentede tekster og beholder egne endringer. I fingerstyle-tabulatur kan gitarens øvre melodistemme vise hvilken sunget stavelse hvert akkordskifte faller på.',
  'Song upload':
    'Lesere gjør Guitar Pro-filer og MIDI-filer om til toner i nettleseren. En lydfil søker etter sangen sin på navnet, eller ONNX-modeller hører akkordene på enheten.',
  'Find a song online':
    'Worker på Cloudflare sender hvert søk videre til de 4 sangsidene som stenger kall fra nettleseren. Appen gjør en sang fra Songsterr om til en Guitar Pro-fil.',
  'Chord and scale detection':
    'En akkorddetektor i en Web Worker sammenligner de trykte tonene med grepene. Skaladetektoren kjører på hovedtråden og foreslår skalaer.',
  'Instruments and sound':
    'Biblioteket smplr spiller General MIDI-lyder fra frie samplesett og laster dem ved første trykk. Melodien og akkordene får hvert sitt instrument.',
  Effects:
    'Hvert instrument går inn i en Web Audio-buss med konvolusjonsklang og delay med tilbakekobling. En glidebryter endrer bussen direkte uten å laste instrumentet på nytt.',
  'MIDI export':
    'Biblioteket midi-writer-js skriver de lastede tonene til en MIDI-fil. En Guitar Pro-skriver lagrer de samme tonene som en Guitar Pro-fil.',
  'Free and Pro':
    'Spill innebygde sanger, les sangtekster og tabulatur og bruk stemmeapparatet gratis. Nettappen gir tilgang til alle funksjonene.',
  'Guitar Upscale Pro':
    'Hvert bygg har hver funksjon med. Android-appen skjuler Pro-funksjonene til Google Play Billing på telefonen melder kjøpet.',
  'Install and offline':
    'En service worker mellomlagrer sidene, koden og sangene for bruk uten nett. Android-appen har det statiske bygget og lydene inne i APK-en.',
  'iPhone app':
    'Capacitor pakker det samme statiske bygget inn i et iOS-prosjekt med tillegg i Swift. StoreKit selger kjøpene, og AdMob viser annonser etter spørsmålet om sporing.',
  'Screen layout':
    'React-komponenter svever over lerretet med gripebrettet i fullskjerm. En innstilling legger akkordene til venstre eller høyre.',
  'Play panel':
    'En spiller går gjennom tonelinjen på klokken i Worker og sender hver tone til bussen. Akkordpanelet henter grepene sine fra workerne som søker etter grep. Den felles volumkontrollen i React åpner en MUI-popover ved knappen; glidebryteren og demping oppdaterer avspillingsvolumet i Redux. En midlertidig React-tilstand skjuler grepdiagrammer og ekstra avspillingskontroller i stående visning uten å endre sangtilstanden. Native Capacitor-programtillegg ber om skjermretning; på nettet avhenger låsing av nettleseren. I liggende fullskjerm vises ekstra kontroller ved behov, mens den samme avspillingskontrolleren forblir aktiv. Autorotasjon tillater alle støttede sensorretninger og følger visningsområdet for å velge stående eller liggende layout. Hold inne retningsknappen i sangtekst i fullskjerm for å velge Autorotasjon, Liggende eller Stående.',
  'Easy and Pro mode':
    'Et filter i spilleren beholder bare akkordene mens Easy er på. En sang uten akkorder spilles hel.',
  'Song links':
    'Menyen lager en søkeadresse på hver side ut fra sangnavnet. Siden åpnes i en ny fane eller i nettleseren på Android.',
  'Built-in songs admin':
    'Adminsiden og eierens telefon skriver sanger til Cloudflare KV. Ruten for telefonen sjekker en utviklernøkkel og starter en utrulling via GitHub Actions.',
  Settings:
    'Redux Toolkit holder hver innstilling, og redux-persist lagrer den i nettleseren. Motoren leser en enkel kopi utenfor React.',
  'Android updates':
    'Bygget fra GitHub spør GitHub Releases etter en nyere APK ved oppstart og ved retur. Et native tillegg laster den ned og åpner installasjonen.',
  Ads: 'AdMob viser banneret og fullskjermannonsen i appene. Et kjøp av Remove ads i Google Play eller utviklernøkkelen på telefonen slår dem av.',
  Languages:
    'i18next holder apptekstene i 10 kataloger og følger språket på telefonen eller i nettleseren. Leksjonssidene bygges per språk under sin egen sti.',
  'Recovering sound downloads':
    'Lydens klargjøringstilstand beholder nedlastingsfeilen og laster lydprøvene på nytt. Å lukke meldingen endrer visningen uten å avbryte en aktiv nedlasting.',
};

export default features;
