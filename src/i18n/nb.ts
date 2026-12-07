import type { Catalog } from './types';

const nb: Catalog = {
  ui: {
    meta: {
      title: 'Workbench Soft: apper for Android, nettet, Windows og macOS',
      description:
        'Workbench Soft lager apper for Android, iPhone, nettet, Windows og macOS. Her står hvert prosjekt med funksjonene sine, fra Memories til Sky Altar.',
      org: 'Et programvarestudio som lager apper for Android, iPhone, nettet, Windows og macOS.',
    },
    notFound: {
      title: 'Fant ikke siden',
      home: 'Til forsiden',
    },
    nav: {
      menu: 'Meny',
      services: 'Tjenester',
      projects: 'Prosjekter',
      process: 'Prosess',
      engineering: 'Utvikling',
      contact: 'Kontakt',
      main: 'Hovedmeny',
      search: 'Søk',
      searchLabel: 'Søk i prosjekter og funksjoner',
      language: 'Språk',
      skip: 'Gå til prosjektene',
      games: 'Spill',
      gamesPanel: 'Om spillene',
      tools: 'Verktøy',
      toolsPanel: 'Alle verktøy',
      sites: 'Nettsteder',
      clients: 'Våre kunder',
    },
    tools: {
      title: 'Gratis nettverktøy',
      intro: 'Nyttige nettleserverktøy fra Workbench Soft. Ingen installasjon nødvendig.',
      paintDescription:
        'Tegn og retusjer bilder med pensler, former, markeringer, tryllestav og klonestempel med myke kanter. Bildene blir på enheten din.',
      openPaint: 'Åpne Paint',
    },
    hero: {
      status: 'Åpen for kundeprosjekter',
      lines: ['Vi designer,', 'bygger og leverer', 'programvare.'],
      lead: 'Workbench Soft er et uavhengig studio. Det lager apper for Android, iPhone, nettet, Windows og macOS, og tar hver av dem fra første spesifikasjon til butikken, til søkeresultatene og til oppdateringene etterpå.',
      start: 'Start et prosjekt',
      work: 'Se arbeidet',
      projects: 'Prosjekter',
      features: 'Funksjoner levert',
      code: 'Kodelinjer',
      platforms: 'Plattformer',
      ads: 'Annonser på studiosidene',
    },
    services: {
      title: 'Hva studioet bygger for deg',
      intro: 'Teamet som leverte appene nedenfor, kan bygge din. Hvert fagområde lenker til prosjektene som viser det.',
    },
    projects: {
      title: 'Arbeidet, funksjon for funksjon',
      intro:
        'Hvert prosjekt nedenfor viser hva det gjør for personen som bruker det. Trykk {key} for å søke etter en funksjon.',
      filter: 'Filtrer prosjektene',
      all: 'Alle',
      find: 'Finn en funksjon',
      searchTouch: 'Trykk på «Finn en funksjon» for å søke etter en funksjon.',
      index: 'Prosjektoversikt',
      features: 'Funksjoner',
      platforms: 'Plattformer',
      stack: 'Teknologi',
      shot: 'Skjerm {n} av {name}',
      more: 'Vis alle {n}',
      less: 'Vis færre',
      openSource: 'Åpen kildekode',
      source: 'Kildekode',
      arch: {
        title: 'Slik er det bygd',
        parts: 'Deler',
        flow: 'Dataflyt',
        links: 'Koblet til',
        design: {
          scale: 'Omfang og grenser',
          data: 'Data',
          interfaces: 'Grensesnitt',
          reliability: 'Pålitelighet',
          security: 'Sikkerhet og personvern',
          performance: 'Ytelse',
          operations: 'Bygg og utgivelse',
          tradeoffs: 'Avveininger',
        },
      },
      kinds: {
        app: 'Apper for folk',
        tool: 'Verktøy for utviklere',
        client: 'Utvikling for kunder',
        internal: 'Interne verktøy i studioet',
        archive: 'Arkiv',
      },
    },
    process: {
      title: 'Fra første spesifikasjon til butikken',
      intro:
        'Hvert prosjekt ovenfor gikk gjennom de samme trinnene. Et kundeprosjekt går gjennom dem også, og kunden ser hvert av dem.',
    },
    contact: {
      title: 'Har du en app i tankene?',
      intro: 'Si til studioet hva det skal lage: ideen, plattformene og fristen.',
      order: 'Bestill en app',
      message: 'Hva skal lages',
      placeholder: 'En app for …, på Android og nett, innen mars.',
      email: 'E-posten din, for svaret',
      name: 'Navn, om du vil',
      send: 'Send bestillingen',
      sending: 'Sender…',
      sent: 'Takk, bestillingen kom fram til studioet. Svaret kommer på e-post.',
      failed: 'Bestillingen ble ikke sendt. Skriv til {email} i stedet.',
      or: 'Vil du heller bruke din egen e-post? Skriv til {email}',
      copy: 'Kopier',
      copied: 'Kopiert',
      subject: 'Et prosjekt for Workbench Soft',
    },
    palette: {
      results: 'Resultater',
      empty: 'Ingen treff. Prøv et annet ord.',
      project: 'Prosjekt',
      feature: 'Funksjon',
      close: 'Lukk',
    },
    footer: {
      noAds: 'Studiosidene viser ingen annonser, bare astrologiartiklene gjør det.',
      releases: 'Utgivelser',
      privacy: 'Personvern',
      about: 'Om oss',
    },
    technologies: 'Teknologier',
  },
  services: [
    {
      title: 'Mobilapper',
      text: 'Apper for Android og iPhone i React Native og Expo. Bakgrunnstjenester, vekkeord, kart, frakoblede data og kjøp i appen. Lansert på Google Play, eller som en APK som oppdaterer seg selv.',
    },
    {
      title: 'Nettapper og PWA-er',
      text: 'Apper i Next.js, React og Astro som installeres på startskjermen og åpnes uten nett. Driftet på Cloudflare Workers, med sider som søkemotorer kan indeksere.',
    },
    {
      title: 'Skrivebord og systemverktøy',
      text: 'Native apper i Rust og Tauri for Windows og macOS. Tastaturkroker, ikoner i systemfeltet, filsortering med angre og installasjonsprogrammer som oppdaterer seg selv.',
    },
    {
      title: 'Kart, tale og lyd',
      text: 'Levende kart med sving-for-sving-ruter. Vekkeord og tale til tekst uten nett. Synther, effekter og MIDI i nettleseren.',
    },
    {
      title: 'Lansering og vekst',
      text: 'Oppføring og lansering på Google Play, Search Console, nettstedskart og strukturerte data. AdMob og AdSense med samtykkemelding, så en plan for de første brukerne.',
    },
    {
      title: 'Utvikling og KI-verktøy',
      text: 'CI på din egen maskinvare, delte GitHub Actions og ferdigheter som får kodeagenter til å følge teamets regler fra sak til sammenslåing.',
    },
  ],
  steps: [
    {
      title: 'Spesifikasjon',
      text: 'Hver funksjon starter som en skriftlig spesifikasjon i repoet: hva den gjør for personen, flytene og grensene. Du leser og godkjenner den samme filen.',
    },
    {
      title: 'Bygging',
      text: 'Arbeidet skjer på en egen gren, med egen database, port og emulator. Hvert trinn er en commit med beståtte sjekker.',
    },
    {
      title: 'Gjennomgang og levering',
      text: 'En pull request med diagrammer over brukerflytene, så CI. Grønne sjekker slår sammen, og dokumentasjonen endres i samme PR.',
    },
    {
      title: 'Lansering og drift',
      text: 'Lansering i butikken, søkeoppsett og oppdateringer i appen. README, arkitektur og funksjonsdokumentasjon stemmer etter hver endring.',
    },
  ],
  projects: {
    baristep: {
      tagline: 'Kaffe som på kafé, steg for steg.',
      lede: 'Lær espresso og lattekunst med illustrasjoner, tidtakere, koppvinkler og videoer av hellingen for én eller to kopper.',
      links: ['Nedlastinger'],
      groups: [
        {
          features: [
            [
              'Kaffeguide',
              'Cappuccino med sjokolade og latte med hjerte, tulipan eller blad til 1 eller 2 kopper. Malte steg, tidtakere og lagrede avkrysninger viser veien. Hellesteg viser koppvinkel og kannehøyde. Sirkel og hjerte har lydløse videoløkker; de andre 33 scenene har bilder.',
            ],
            [
              'Utgivelser og oppdateringer',
              'Android ser etter en ny APK på GitHub ved start og når du kommer tilbake. Menyen viser versjonen og lar deg sjekke selv; nedlastingen viser fremdrift. iOS og nett har ingen APK-oppdatering.',
            ],
          ],
        },
      ],
    },
    memories: {
      tagline: 'Gjenoppdag gode minner uten å gi opp personvernet.',
      lede: 'Få daglige tilbakeblikk fra din egen NAS, søk etter personer og bildeinnhold, utforsk reiser på kart, rediger og del album. Originalene blir hjemme hos deg.',
      links: ['Åpne nettstedet', 'App Store'],
      groups: [
        {
          features: [
            [
              'Daglig påminnelse',
              'Et varsel til valgt tid nevner året og stedet, for eksempel «For 3 år siden i Japan». Utenlandsturer kommer først.',
            ],
            ['I dag', 'Denne måneden og dagen i hvert år av biblioteket. Et trykk på datoen velger en annen dag.'],
            [
              'Turer',
              'Flere dager med bilder fra utlandet blir en tur. Én lenke åpner bildene fra første til siste dag.',
            ],
            [
              'Bilder',
              'Hvert bilde og hver video, nyeste først, under en overskrift per dag. Arkivet viser hvert år og hver måned med antall.',
            ],
            ['Filtrer på sted', 'Hver dag viser hvor den var. En filterlinje søker etter steder og velger enheter.'],
            [
              'Kamera- og dronebilder',
              'Bilder fra et kamera eller en drone får sin egen gruppe ved siden av mobilbildene.',
            ],
            [
              'Klyp for å endre størrelse',
              'Et klyp setter 1 til 6 ruter per linje, felles for hvert rutenett og husket mellom oppstarter.',
            ],
            [
              'Send mange samtidig',
              'Et langt trykk starter valget. De valgte bildene går til hvilken som helst app i én deling.',
            ],
            [
              'Albumlenker',
              'Valgte bilder blir en lenke. Den andre personen åpner albumet i en nettleser, uten app eller konto.',
            ],
            [
              'Memories i nettleseren',
              'NAS-en gir appen til datamaskiner i tailnet, med alle bildene og samme sortering og redigering som på telefonen.',
            ],
            [
              'Rydd',
              'Trinnkort sorterer bildene på mobilen, flytter dem til daterte mapper på NAS-en og frigjør plass på mobilen.',
            ],
            [
              'Importer fra Google Foto',
              'Velg bilder i Google Foto, så laster appen dem ned til DCIM, og derfra går de til NAS-en.',
            ],
            ['Sorter på NAS-en', 'Valgte NAS-filer får dato i navn og mappe, på NAS-en og i indeksen samtidig.'],
            ['Visning', 'Bilder og videoer i fullskjerm, med sveip til neste. Videoer spilles rett fra NAS-en.'],
            ['Koble til NAS-en', 'Appen finner NAS-en på Wi-Fi. Én pålogging åpner bildemappen over WebDAV.'],
            ['Borte fra hjemmet', 'En andre adresse gjennom Tailscale når NAS-en uten å åpne den mot internett.'],
            [
              'Synkroniseringsstatus',
              'Et banner viser hva mobilen og NAS-indeksen har, hva som kjører nå og hva som kommer etterpå.',
            ],
            [
              'Mobildata',
              'Den første synkroniseringen over mobildata spør først. En bryter i innstillingene endrer svaret.',
            ],
            [
              'Indeks på NAS-en',
              'En indekserer på NAS-en leser bildene fra sin egen disk, langt raskere enn synkronisering over WebDAV.',
            ],
            [
              'Bytt til ny mobil',
              'Den nye mobilen tar indeksen fra den gamle, i stedet for en første synkronisering som tar timer.',
            ],
            ['Språk', 'Appen følger språket på mobilen. Android 13 og nyere lar deg velge det per app.'],
            ['Lyst og mørkt', 'Følger mobilen, eller et fast valg i innstillingene.'],
            ['Fjern annonser', 'Et engangskjøp på Google Play skjuler annonsene på hver mobil med samme Google-konto.'],
            [
              'Memories Pro',
              'Gratis: de 3 personene med flest bilder, 5 søk i måneden på det et bilde viser, og Rediger. Ett kjøp til A$7.99 på Android åpner hver person, søk uten grense, albumlenker, duplikatkontrollen, turlisten, stedskartet og Tegn, og fjerner reklamen.',
            ],
            [
              'Sortering på PC',
              'Skrivebordsappen sorterer en mappe i de samme mappene for år, sted og dager som telefonen.',
            ],
            ['Arkiv', 'Hvert år og hver måned med antall bilder. Et trykk åpner hele måneden.'],
            [
              'Reiseliste og stedskart',
              'Arkivet viser utenlandsreiser og bilturer, og tegner hvert bilde med GPS på ett kart, per år.',
            ],
            [
              'Personer',
              'NAS-en grupperer ansikter etter person, navngitte først. En ukjent person kan slås sammen med en navngitt person direkte fra kortet.',
            ],
            [
              'Dagbok om en person',
              'Notater om hva en person gjorde og sa, med dato og alder. Trykk på et notat for å endre eller slette det, og legg til bilder og videoer fra telefonen eller biblioteket. Bildene fra den dagen vises ved hvert notat, og et koblet Google-dokument holdes likt begge veier.',
            ],
            [
              'Søk etter det et bilde viser',
              'Finn en hund, en kirke, et pass, rødt eller skyer, og kombiner med en person eller et sted som Kiama. NAS-en finner tingene selv, uten sky.',
            ],
            [
              'Hendelsesmapper i hvilken som helst filutforsker',
              'Legg et ord i hakeparentes til et mappenavn, så samler NAS-en lenker til disse mappene, slik at Windows Utforsker, en Mac eller en filapp på telefonen åpner dem. Kameraklipp får en lenke inne i hendelsen sin.',
            ],
            ['Side for indeksering', 'En side på NAS-en viser hvor langt ansiktsmotoren og indeksereren har kommet.'],
            ['Album om en person', 'Et album om ett barn åpnes som en utklippsbok, ett kapittel per leveår.'],
            ['Snu et bilde', 'Et bilde som ligger på siden, rettes opp i filen på NAS-en.'],
            [
              'Rediger et bilde',
              'Memories og Shuttrix deler beskjæring, rotering, tegning og bildetekst. På Android erstatter Lagre JPEG, PNG eller WebP; Lagre kopi beholder originalen. Nettleseren laster ned en kopi.',
            ],
            ['Tegn et nytt bilde', 'Penselen i I dag åpner et blankt ark med alle verktøyene.'],
            ['Bilder på telefonen', 'Telefonbilder vises i hvert rutenett, og Rydd laster dem opp til NAS-en.'],
            ['Innstillinger', 'Én rad per del med verdien: påminnelser, galleri, NAS, hjem.'],
            [
              'Duplikater på NAS-en',
              'Par med samme opptakstid og størrelse side om side, så den ekstra kopien kan fjernes.',
            ],
            ['Oppdateringer', 'Bygget utenfor en butikk finner, laster ned og installerer sin nye versjon.'],
            [
              'Lys, uskarphet og skrifter',
              'Eksponering fra −6 til +6 EV, fargetone, skygger og høylys. Elliptisk bakgrunnsuskarphet og tilt-shift har justerbart skarpt område. Tekst tilbyr skrifter med og uten seriffer og fast bredde. Opptaksinnstillinger er utelatt.',
            ],
            [
              'På iPhone',
              'Den samme appen på iPhone: NAS, denne dagen i tidligere år, redigering som lagrer i Bilder, og kjøp i App Store. Sortering av kameramappen blir på Android.',
            ],
            [
              'Behold valgte telefonkopier under opprydding',
              'Se gjennom verifiserte telefonkopier før fjerning, fjern merket fra filer du vil beholde, og se antall og størrelse. Bare valgte kopier går til den siste NAS-kontrollen.',
            ],
            [
              'Last inn medier i offentlige album på nytt',
              'Besøkende i offentlige album kan prøve å laste inn utilgjengelige medier på nytt eller laste dem ned. Lukking gir fokus tilbake til forhåndsvisningen; sene svar endrer ikke utvalget.',
            ],
          ],
        },
      ],
    },
    spotthecam: {
      tagline: 'Hør fotoboksvarsler uten å ta mobilen opp av lomma.',
      lede: 'På Android gir aktiverte bakgrunnsvarsler talebeskjed om fartskameraer og fartsgrenser også med låst skjerm, uten å åpne appen før hver tur. Offisielt kart for Australia og New Zealand, talenavigasjon og kjørelogg.',
      links: ['spotthecam.com', 'App Store'],
      groups: [
        {
          title: 'På kartet, i hvilken som helst nettleser',
          features: [
            [
              'Gjeldende grenser',
              'Hvert kamera viser grensen akkurat nå. I en skolesone følger tallet sonens tidsplan.',
            ],
            ['Søk etter forstad', 'Skriv en forstad, og kartet flyr til kameraene der.'],
            ['Kameratyper', 'Et trykk beholder bare typene du trenger. Nettleseren husker valget.'],
            ['Følg meg', 'Kartet følger deg og snur seg etter kjøreretningen. Gatenavn og skilt står rett.'],
            ['Kameradetaljer', 'En markør viser typen, adressen, grensen nå og en lenke til den offisielle kilden.'],
            [
              'Fungerer uten nett',
              'Kameralisten og hvert kartområde du har åpnet, blir på enheten. Den kan installeres som en app.',
            ],
            ['Lyst og mørkt kart', 'Auto følger enheten, eller velg i tannhjulmenyen.'],
            ['Språk', 'Kartet og Android-appen på 9 språk.'],
            [
              'Sider og reklame',
              'Sidene Om, Hvordan, Typer, Kilder og Vilkår, en side per kamera, et banner under kartet.',
            ],
            [
              'Prøv karthandlinger på nytt',
              'Prøv et mislykket adressesøk på nytt uten å miste kartpunktet. Navn og sted beholdes når favorittendringer må gjentas; stedsforslag støtter tastatur og berøring.',
            ],
          ],
        },
        {
          title: 'Android-app',
          features: [
            [
              'Fartsmerke',
              'Fart og fartsgrense vises i bilen. Tog- og flydeteksjon demper veimeldingene. Veier merket med mph bruker miles per time på skjermen og i stemmen.',
            ],
            [
              'Kameravarsler',
              'Et pip omtrent 20 sekunder før, så «Fartskamera forut. Grense 60.» Det når også låseskjermen og viser når kameraet står på den andre siden av veien.',
            ],
            ['Varsler alltid klare', 'Varslene virker mellom turer og etter at Android starter appen på nytt.'],
            ['Over grensen', '«Du kjører i 72. Sett ned farten.» Bare nær kameraer, eller på alle veier.'],
            ['Skolesoner', 'Fartsgrensen følger sonens tider og skoleterminene i NSW.'],
            [
              'Høye varsler',
              'Full lydstyrke fra telefonhøyttaleren, også i lydløs modus eller med Bluetooth. Hver del har en bryter.',
            ],
            [
              'Stille over musikk',
              'Mens musikk eller en podkast spiller, tier stemmen, sier bare ekte fotobokser eller sier alt. Kameraplasser har sin egen bryter.',
            ],
            ['Forfatterens stemme', 'En Pro-stemme spilt inn med appskaperens egen stemme.'],
            [
              'Gater med den valgte stemmen',
              'Med Maisie, Ava eller Andrew leses gatenavn og fartsgrensen deres også med den stemmen. Opptakene kommer fra spotthecam.com, og en gate uten opptak leses med telefonens stemme.',
            ],
            [
              'Kjørelogg',
              'Kjøreturer og gåturer registreres av seg selv. Hver tur viser kjørte og gåtte kilometer hver for seg. Hver rute viser farten din ved hvert kamera, grønt eller rødt. Farten blir på telefonen din.',
            ],
            [
              'Turlinje etter fartsgrense',
              'Fargen på turlinjen viser farten mot fartsgrensen. Et trykk viser fart, fartsgrense og gate.',
            ],
            [
              'Turstatistikk',
              'Snittfart og toppfart, hvor mye av kjøringen som gikk over grensen og hvor mye, fotoboksene du passerte for fort, og tiden tapt i kø. En markør på kartet viser hver kø.',
            ],
            [
              'Del en tur',
              'En lenke viser ruten i hvilken som helst nettleser. Stopp deling fjerner den fra serveren.',
            ],
            ['Distanse', 'Store sifre viser km for turen nå og totalen for dagen.'],
            [
              'Sving-for-sving-ruter',
              'Raskeste rekkefølge gjennom stoppene, svinger varslet ved 500 m og 200 m, rundt dagens trafikk. En feil sving gir en ny rute.',
            ],
            [
              'Rutevalg',
              'Tur-retur, til fots eller utenom bomveier. Favoritter som Hjem legges til ruten med et trykk.',
            ],
            [
              'Hey Spot',
              '«Hey Spot, go to Bondi Beach, Manly and back.» En modell på mobilen hører vekkeordene uten nett.',
            ],
            ['Hey Spot, hvilken gate er jeg i?', 'Appen sier gaten og fartsgrensen der.'],
            ['Skjermen holdes på', 'Kartet lyser på dashbordet så lenge appen er åpen.'],
            [
              'Selvoppdatering',
              'APK-en ser etter en nyere utgivelse på GitHub, med størrelse, fremdrift og en avbryt-knapp.',
            ],
            [
              'SpotTheCam Pro',
              'Gratis: 3 turer med autostart, statistikken for den siste turen og stemmen Ava eller Andrew hver uke. Et engangskjøp fjerner hver grense og skjuler annonsene.',
            ],
          ],
        },
        {
          title: 'iPhone-app',
          features: [['Samme app på iPhone', 'Kartet, turene, talevarslene, rutene og Pro, nå i App Store.']],
        },
      ],
    },
    'guitar-upscale': {
      tagline: 'Si navnet på en låt og spill med tabulatur, akkorder og tekst.',
      lede: 'Talesøk laster automatisk tilgjengelig tabulatur, akkorder og synkroniserte sangtekster. Spill et virtuelt instrument, utforsk skalaer og akkordgrep, stem gitaren, lag flersporslooper og eksporter MIDI.',
      links: ['guitar-upscale.com'],
      groups: [
        {
          features: [
            [
              'Gripebrett',
              'Gripebrettet fyller skjermen, markerer tonene i skalaen og spiller hver tone du trykker på.',
            ],
            [
              'Skala, stemming og kapo',
              'Én knapp viser toneart og modus, og åpner valgene for skala, stemming og kapo.',
            ],
            ['Stemmeapparat', 'Lytter gjennom mikrofonen, med en skive som vokser med vinduet.'],
            ['Akkorder i tonearten', 'Én akkord per skalatone, for eksempel Em F#dim G Am Bm C D for e-moll.'],
            ['Klimpring', 'En holdt akkord klimprer et mønster i takt med klokken. Mønstrene kan redigeres.'],
            ['Sangliste', 'Innebygde sanger og dine egne. Sanger som passer skalaen nå, vises i grønt.'],
            [
              'Talesøk',
              'Si et sangnavn. Ordene fyller søket, og et kort spiller treffet etter 4 s, med mindre du velger et annet eller avbryter.',
            ],
            ['Hey Guitar', '«Hey Guitar, play Metallica One.» Appen svarer «Listening» og spiller den.'],
            ['MIDI-opptak', 'Tar opp tonene og akkordene du spiller. Toner appen spiller av, holdes utenfor opptaket.'],
            ['Looper', 'Korte looper på flere kanaler spiller sammen.'],
            ['Kvantisering', 'Én lengde fra 1/1 til 1/64 setter rutenettet, opptaket og looperen, som i Cubase.'],
            ['Piano roll', 'Tegn, flytt, strekk, kopier og slett toner. Linjalen markerer vers, refreng, bro og solo.'],
            ['Tabulaturvisning', 'Et spor som tabulatur i Guitar Pro-stil, med en spillemarkør som følger sangen.'],
            [
              'Akkordark',
              'Akkordnavn i takter som lyser opp med sangen. Lim inn tekst med akkorder, så stiller den seg etter sangen.',
            ],
            [
              'Last opp sanger',
              'Guitar Pro- og MIDI-filer legges til i sanglisten. En MP3 finner sangen sin på nett, med akkordene.',
            ],
            [
              'Finn en sang på nettet',
              'Søker på 4 sangnettsteder samtidig. En sang fra Songsterr blir til en Guitar Pro-fil.',
            ],
            ['Gjenkjenning av akkorder og skalaer', 'Spill, og appen navngir akkorden eller skalaen den hører.'],
            ['Instrumenter', 'Egne instrumenter for melodi og akkorder: sitar, banjo, koto, strykere og flere.'],
            [
              'Effekter',
              'Romklang og delay, hver med egen bryter og egne glidebrytere. Lyden endres mens en glidebryter beveger seg.',
            ],
            ['MIDI-eksport', 'Filer lastes ned, eller sendes ut gjennom delingsmenyen.'],
            [
              'Guitar Upscale Pro',
              'Ett kjøp på Google Play åpner opptak, looper, sangopplasting og søk og temaer på Android, og fjerner reklame. På nettet er alle funksjoner åpne.',
            ],
            [
              'Installasjon og uten nett',
              'En PWA som åpnes i fullskjerm i liggende format. Android-APK-en oppdaterer seg selv.',
            ],
            [
              'iPhone-app',
              'Den samme appen på iPhone, med kjøp via App Store. Den kommer i App Store når det finnes en Apple-konto.',
            ],
            ['Skjermoppsett', 'Gripebrettet fyller skjermen, og panelene flyter over hjørnene.'],
            [
              'Avspillingspanel',
              'Spiller det som er lastet, går steg for steg, stokker sanger og lagrer dem. Akkordpanelet viser et grepsdiagram over hver akkord. En ?song=-lenke, eller en annen app som Lumiere Player, åpner en sang.',
            ],
            ['Easy- og Pro-modus', 'Easy spiller bare akkordene, så en nybegynner kan klimpre med.'],
            ['Sanglenker', 'Én meny søker etter den åpne sangen på sider for akkorder, tabs, video og tekst.'],
            ['Admin for sanger', 'Eieren legger til og fjerner de innebygde sangene på en adminside.'],
            ['Innstillinger', 'Tannhjulet åpner en skuff, og hver verdi tåler en omlasting.'],
            ['Android-oppdateringer', 'APK-en fra GitHub installerer den nyere utgivelsen. Play oppdaterer sitt bygg.'],
            ['Reklame', 'Reklame til Remove ads er kjøpt. Utviklerens telefon åpner uten.'],
            ['Språk', 'Skjermene følger telefonen eller nettleseren, og leksjonene finnes på 10 språk.'],
            [
              'Gjenopprette lydnedlastinger',
              'Prøv mislykkede lydnedlastinger på nytt uten å laste inn siden på nytt. Å lukke meldingen avbryter ikke nedlastingen; hjelpetekst og lenker beholder vanlig nettleseroppførsel.',
            ],
          ],
        },
      ],
    },
    tickalot: {
      tagline: 'Handle, pakk og planlegg sammen, uten konto.',
      lede: 'Del lister via lenke og kryss av i sanntid. Dikter varer, sammenlign Coles- og Woolworths-priser, følg butikkens rekkefølge og planlegg reiser.',
      links: ['tickalot.web.app', 'App Store'],
      groups: [
        {
          features: [
            [
              'Del med lenke',
              'Begge mobilene ser hvert kryss direkte. Endringer gjort uten nett synkroniseres når nettet er tilbake.',
            ],
            ['Basisliste', 'Det du vanligvis kjøper. Noen få trykk gjør den til ukens liste, med mengder og notater.'],
            [
              'Skriv eller si mange varer',
              '«Croissanter 2 pakker à 3, økologiske egg» blir 2 varer med mengder. Engelsk og russisk.',
            ],
            ['Bilder', 'Appen velger en emoji ut fra navnet på hver vare. Ett trykk legger til et bilde.'],
            [
              'Butikkens hyller',
              'Velg butikken fra OpenStreetMap og skriv inn en hylle én gang. Listen følger så runden din.',
            ],
            ['Delte hyller', 'Hyller én kunde skriver inn, fylles ut for alle som velger samme butikk.'],
            ['Priser hos Coles og Woolworths', 'En enhetspris under hver vare, med den billigste butikken i grønt.'],
            ['Pakking til en tur', 'Hver tur starter som en kopi av den vanlige pakkelisten din.'],
            ['Ting å se', 'Steder fra Wikipedia, fordelt på dagene av turen.'],
            ['Ferdige lister', 'En ferdig liste rydder seg bort selv, uten opprydding for hånd.'],
            ['Lyst og mørkt', 'Følger mobilen, eller et fast valg.'],
            ['Oppdateringer', 'APK-en tilbyr en nyere utgivelse med størrelsen og en advarsel ved mobildata.'],
            ['Reklame', 'Et engangskjøp. Folk i Europa ser samtykkeskjemaet før noen annonse.'],
            [
              'Tick-a-Lot Pro',
              'Ett kjøp i Google Play låser opp Pakking, Ting å se, rekkefølgen i butikken og prisene, og skjuler reklamen. Før kjøpet er dette gratis: 3 priser per liste, 1 handletur i butikkrekkefølge og 1 liste av hvert slag.',
            ],
            ['Ukehandelen for to', 'Én lager listen, den andre krysser av på vei hjem.'],
            ['Sanger å lære', 'En liste med sanger på gitar, de mest ønskede først.'],
            ['Endre og slette', 'Hvert felt lagres selv, et trykk krysser av, og sletting kan angres.'],
            ['Språk', 'En delt liste åpnes på språket til telefonen som åpner den.'],
            ['Finn Tick-a-Lot i søk', 'Guider og en forside fører folk fra søk til appen.'],
            [
              'Lisenser for åpen kildekode',
              'Innstillinger viser hver pakke appen bruker, under lisensteksten den deler.',
            ],
            [
              'Lange lister',
              'På Android drar en grønn knott i høyre kant en liste med 80 ting til hvilket som helst punkt. Den blekner 1,5 sekunder etter at listen stopper.',
            ],
            [
              'Lagre endringer og prøve angre på nytt',
              'Redigerte verdier beholdes til lagringen lykkes. Ferdig og Tilbake venter på de siste endringene. Mislykket lagring eller angring kan prøves på nytt uten å miste gjenopprettingshandlingen.',
            ],
          ],
        },
      ],
    },
    keeppad: {
      tagline: 'Fang en tanke uten å låse opp mobilen.',
      lede: 'Si «Hey Keep» på Android for å diktere med skjermen av. Ta opp gjennom pauser, organiser notater automatisk og del dem eller send dem til Memories.',
      links: ['keeppad.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Hey Keep',
              'Et vekkeord mobilen lytter etter i bakgrunnen. «Эй, Кип» fungerer også. Svarene kommer med Maisie, kvinne, mann eller forfatterens stemme, og Tilpass til min stemme stiller vekkeordet inn etter deg.',
            ],
            [
              'Lang opptak',
              'Et Hey Keep-notat fortsetter gjennom pauser og låst skjerm til du trykker Stopp. Et opptak Android avbryter, lagres som notat.',
            ],
            [
              'Stopp og fortsett',
              '«Stopp» avslutter notatet med en gang. «Hey Keep, fortsett» legger til i det nyeste notatet.',
            ],
            ['Opptak med knapp', 'Ordene vises på skjermen mens du snakker.'],
            ['Lydopptak', 'På Android 13 og nyere og på iPhone beholder et notat lyden sin.'],
            [
              'Grupper',
              'Gjøremål, Handling, Ideer, Jobb og flere. KI på enheten velger gruppen på mobiler som har det.',
            ],
            [
              'Språk',
              'Et notat bruker ett av språkene eller begge. På Android 14 kan et notat bytte språk ved en pause.',
            ],
            [
              'Del med lenke',
              'Den andre personen åpner notatet i appen eller en nettleser, og begge redigerer det direkte.',
            ],
            ['Send til andre apper', 'Nye notater går til Obsidian, Notion, Todoist, Google Dokumenter eller OneNote.'],
            ['Nettsted', 'Delte notater åpnes i en nettleser, ved siden av veiledningene og retningslinjene.'],
            [
              'Oppdatering i appen',
              'APK-en finner en nyere utgivelse, laster den ned og åpner installasjonsprogrammet.',
            ],
            ['Lyst og mørkt', 'Følger mobilen, eller et fast valg.'],
            ['Reklame', 'Ett banner på startskjermen, etter samtykke i Europa.'],
            ['Fjern reklame', 'Et engangskjøp skjuler banneret på hver telefon på kontoen.'],
            [
              'Høy lyd fra telefonhøyttaleren',
              'Svar og opptak spilles fra telefonhøyttaleren på fullt volum. Innstillingene slår på Bluetooth eller telefonvolumet.',
            ],
            [
              'Notater om en person går til Memories',
              'Et notat som starter med navnet til noen i Memories, havner i dagboken deres på NAS-en hjemme.',
            ],
            [
              'KeepPad Pro',
              'Gratisappen lager 3 lenker og kobler til 1 app du velger. Ett kjøp fjerner begge grensene, åpner sending til Memories og fjerner reklamen.',
            ],
            [
              'Rask rulling',
              'På Android drar en finger rulleknotten i notatlisten til hvilket som helst punkt, helt ned til siste notat.',
            ],
            [
              'Notater i telefonens sikkerhetskopi',
              'Androids sikkerhetskopi til Google Disk tar vare på notater, grupper og innstillinger, så en ny telefon får dem tilbake. Opptak er ikke med.',
            ],
            [
              'Krasjrapporter',
              'Et krasj på Android sender sporet til Firebase Crashlytics, uten notattekst eller opptak.',
            ],
          ],
        },
      ],
    },
    servohop: {
      tagline: 'Finn billig drivstoff og elbilladere i hele Australia.',
      lede: 'Sammenlign offisielle drivstoffpriser på kart, se prishistorikk, sett prisvarsler og finn ladestasjoner i nærheten. Gratis og uten konto.',
      links: ['servohop.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Priser på kartet',
              'Grønne nåler for den billigste tredjedelen, gule for midten og røde for den dyreste. Fargede bølger ruller ut fra den laveste prisen som et jordskjelv. En pris som en feed slutter å sende, forsvinner fra kartet etter 3 dager.',
            ],
            ['Din plass på kartet', 'En blå prikk viser deg, med en pil som snur seg etter kompasset.'],
            [
              'Stasjonsliste',
              'Stasjonene i bildet, billigst først, med merke, forstad og når prisen endret seg. Den sier fra når prisene i en delstat er sene. Uten nett viser den det siste området med lagrede priser og Prøv igjen.',
            ],
            [
              'Prishistorikk',
              'Dagssnittet over et bånd fra laveste til høyeste, for 30, 90 eller 365 dager. Året åpner gratis for 3 stasjoner.',
            ],
            [
              'Prisvarsel',
              'Lagre en stasjon og et drivstoff med din pris. Telefonen sier fra når prisen faller under den, eller til det laveste på 30 dager. Ett varsel er gratis.',
            ],
            ['Meldinger fra sjåfører', 'Der det ikke finnes data fra delstaten, sender sjåfører prisen fra skiltet.'],
            [
              'Elbilladere',
              'Nettverk, kontakter og høyeste effekt. Sjåfører melder prisen per kWh, og appen lagrer historikken.',
            ],
            ['Søkesider', 'En side for hver delstat, forstad og stasjon, med strukturerte data og et nettstedskart.'],
            [
              'Tekst og guider på nettstedet',
              'Startsiden forklarer kartet med ord, og guider forklarer drivstoffpriser, hver delstats ordning, kvalitetene og lading av elbil.',
            ],
            [
              'Selvoppdatering',
              'APK-en sjekker GitHub ved oppstart og hver gang du kommer tilbake, og viser nedlastingen i toppfeltet.',
            ],
            ['Fjern annonser', 'Et engangskjøp på Google Play, som gjenopprettes på en ny mobil.'],
            [
              'ServoHop Pro',
              'Ett kjøp skjuler reklamen og åpner grafen for 365 dager, Hey Servo og et prisvarsel for hver stasjon. Hver av dem virker gratis innenfor en grense først.',
            ],
            [
              'Områdesøk',
              'Søk etter en forstad eller et postnummer, og kartet flyr dit. Hver rad viser avstanden, sortert etter pris, avstand eller effekt.',
            ],
            [
              'Hey Servo',
              'Si «Hey Servo, go to the nearest charger», så starter Google Maps navigasjonen. 7 dager gratis, deretter en del av Pro. Bare Android.',
            ],
            ['Drivstoffpanel', 'Velg bensin, diesel, gass eller ladere, treg AC eller rask DC.'],
            ['Reklame', 'Ett banner under listen: AdMob i appen, AdSense på nettstedet.'],
            [
              'App Store',
              'Appen for iPhone og iPad kommer gjennom App Store, bare i Australia, siden prisene kommer fra dataene til de australske delstatene. Oppføringen finnes på 9 språk.',
            ],
            ['Språk', 'Skjermene finnes på 9 språk og følger telefonen eller nettleseren.'],
            [
              'Lenker åpner appen',
              'En servohop.com-lenke til en stasjon, en forstad, en delstat eller forsiden åpner Android-appen på den skjermen.',
            ],
            [
              'Lisenser for åpen kildekode',
              'Innstillinger viser hver pakke med åpen kildekode i appen med lisensen. Et trykk åpner npm-siden.',
            ],
          ],
        },
      ],
    },
    songcatcher: {
      tagline: 'Hører du en god låt? Si «Shazam» uten å røre mobilen.',
      lede: 'På Android kan du gjenkjenne musikk med låst skjerm og automatisk legge den i Spotify-favoritter og Lumiere. Finn tekster og tabulatur i Guitar Upscale.',
      links: [],
      groups: [
        {
          title: 'Fang en sang',
          features: [
            [
              'Vekking med stemmen',
              'Si «Shazam» med telefonen låst i lomma, og et pip svarer. På skjermen lyser en stor knapp mens den venter, fyller en ring mens den lytter og snurrer mens den lagrer.',
            ],
            [
              'Sanggjenkjenning',
              'Telefonen lager selv lydfingeravtrykket til Shazam og spør Shazam etter 3 sekunder musikk, så ved 6, 9 og 12. Bare fingeravtrykket forlater telefonen. En versjon med Apples ShazamKit og et utviklertoken spør heller den offisielle ShazamKit-katalogen. Det er den lovlige veien til en betalt utgivelse på Google Play.',
            ],
            [
              'Likte sanger i Spotify og Lumiere',
              'Hver sang havner i Likte sanger i Spotify og Lumiere, merket Fra SongCatcher.',
            ],
            [
              'Svar med stemme',
              'En stemme sier sangen den lagret, eller at den ikke fant noen, mens musikken dempes. Et russisk, japansk, koreansk eller kinesisk navn leses av en stemme på det språket.',
            ],
            [
              'Fangst uten nett',
              'Uten internett venter fingeravtrykket på telefonen og sendes senere, i opptil en uke.',
            ],
            [
              'Fangede sanger',
              'Den siste sangen vises på et kort med omslag, album og år. Tidligere sanger, opptil 50, følger i en liste. Én knapp lagrer sangene som venter på Spotify uten nytt opptak.',
            ],
            ['Sangtekster', 'Et trykk på en sang åpner teksten fra LRCLIB, lagret på telefonen etter første lasting.'],
            [
              'Finn tabulatur i Guitar Upscale',
              'Med Guitar Upscale på telefonen åpner en gitarknapp på sangkortet sangens tabulatur, som i Lumiere.',
            ],
            ['Språk', 'Skjermene og stemmen på 9 språk, etter språket på telefonen.'],
          ],
        },
        {
          title: 'Delt med de andre appene',
          features: [
            [
              'Delt mikrofon',
              'keepPad, Lumiere, SongCatcher, SpotTheCam og ServoHop hører vekkeordene sine samtidig. Én app holder mikrofonen og gir hver vekking videre til appen den hører til.',
            ],
            [
              'Vekkemotor',
              'Én motor hører hvert vekkeord: en liten modell per frase, tilpasset eierens stemme, og en nøkkelordsøker for fraser uten modell.',
            ],
          ],
        },
      ],
    },
    consdr: {
      tagline: 'Hva koster minst: novated lease, billån eller kontantkjøp?',
      lede: 'Sammenlign totalkostnader i Australia, inkludert skatt, FBT, driftskostnader og tapte renter. Utforsk avtaleperioder og del beregninger med kilder.',
      links: ['consdr.com'],
      groups: [
        {
          features: [
            [
              'Tre måter side om side',
              'Sammenlign totalkostnaden for hvert alternativ over samme periode. Ugyldige felt pauser resultatene; velg et navngitt felt for å åpne og rette det.',
            ],
            ['Hvor pengene går', 'Hver sum deles i bil, finansiering, driftskostnader, skatt og tapte renter.'],
            [
              'Innstillinger for leasing og lån',
              'Rente, restverdi, gebyrer, drivstoff gjennom leasingen og FBT-fritaket.',
            ],
            [
              'FBT etter biltype',
              'Regelen for en elbil, en ladbar hybrid eller en bensinbil, etter startdato og pris.',
            ],
            ['Dokumentavgift per delstat', 'Alle 8 delstater og territorier, ut fra pris, biltype og startdato.'],
            [
              'Renter på kontoen',
              'Pengene vokser hver måned på en offsetkonto for boliglånet eller en sparekonto, så sammenligningen blir rettferdig.',
            ],
            ['Boliglån', 'Hvor mye mindre en bank vil låne ut mens bilen betales ned.'],
            ['Utregning og kilder', 'Hvert trinn i summen, med en kilde for hvert faste tall.'],
            ['Vanlige spørsmål', 'Svar om leasing, elbilfritaket, restverdi og boliglån.'],
            [
              'Veiledninger',
              'Enkle sider om novated lease, FBT, restverdi og dokumentavgift, med tall fra de samme reglene.',
            ],
            ['Lagrede felt', 'En ny innlasting beholder feltene dine. Tilbakestill tømmer dem.'],
            ['Uten nett', 'Kalkulatoren åpnes uten nett etter første besøk.'],
            ['Fargetema', 'Auto, lyst eller mørkt.'],
            ['Fjern annonser', 'Et engangskjøp i Android-appen.'],
            ['Hvilken leieperiode koster minst', 'Samme bil over 1 til 5 år, med den billigste perioden merket.'],
            [
              'Hvis du slutter i jobben',
              'En sluttdato viser innfrielsesbeløpet og fire veier ut av leasingen, hver med beløpet fra egen lomme og tapet.',
            ],
            ['Språk', 'Kalkulatoren på 9 språk, med beløp i australske dollar.'],
            ['Reklame', 'AdSense-blokker på nettstedet og et AdMob-banner i Android-appen.'],
            ['Ingen reklame på utviklerens telefon', 'Hvert bygg skjuler banneret på en telefon med utviklernøkkelen.'],
            [
              'iPhone-app',
              'Kalkulatoren, guidene og sidene som iPhone-app, uten nett fra første start. Den venter på App Store.',
            ],
            [
              'Fjern reklame på iPhone',
              'Én betaling i App Store skjuler banneret. Gjenopprett kjøp henter kjøpet på en ny iPhone.',
            ],
            [
              'Del resultatet',
              'Se gjennom resultatet og lenken før kopiering eller deling. Ta med beregningsforutsetningene hvis du ønsker det; private beløp holdes utenfor URL-en. Du kan velge teksten manuelt hvis kopiering mislykkes.',
            ],
          ],
        },
      ],
    },
    games: {
      tagline: 'Festspill for familie og venner, uten registrering.',
      lede: 'Del en romlenke og tegn, gjett eller gi ledetråder på mobil og i nettleser. Barnemodus er inkludert. Bygg kjedereaksjoner sammen i Kinetic Studio.',
      links: ['Alle spillene', 'Gjett tegningen', 'Tegnetelefon', 'Hintduell', 'Kinetic Studio'],
      groups: [
        {
          features: [
            ['Rom med lenke', 'Én lenke samler 2 til 12 venner i samme rom.'],
            [
              'Barnemodus',
              'Også et barn som ikke kan lese, spiller: trykk på et dyr for å bli med, trykk på et bilde for å gjette, hør hvert ord lest høyt.',
            ],
            ['Gjett tegningen', 'Tegn et ord, gjett de andres tegninger, kjemp om poeng.'],
            ['Tegnetelefon', 'En setning blir til tegninger og tilbake, og albumet viser hvordan den endret seg.'],
            ['Hintduell', 'Et ordspill i lag der hvert hint er åpent og det lønner seg å stjele.'],
            [
              'Tegneverktøy',
              'Penn, viskelær, fyll, linje, rektangel, sirkel, 20 farger, 4 størrelser og angre, med store farger for små fingre.',
            ],
            ['Språk', 'Sidene og rommene fungerer på engelsk og russisk.'],
            ['Reklame', 'Spillene er gratis, med et banner på sidene, i lobbyen og på resultatene.'],
            ['Apper for Android og iOS', 'De samme spillene som en installert app.'],
            ['Festpreg', 'Festglød om kvelden, eller godtepastell i lys modus, med en farge for hvert spill.'],
            [
              'Valg ved første oppstart i Kinetic',
              'Start med veiledet øving, kampanje, et tomt verksted eller et redigerbart eksempel. Hjelp åpner valget igjen; prosjekt- og invitasjonslenker åpnes direkte.',
            ],
            [
              'Lydmikser i Kinetic',
              'Juster hovedvolum, effekter og musikk separat, med en stille forhåndsvisning og nytt lydforsøk. Lyden starter dempet, venter på en handling og er lokal for hver spiller.',
            ],
            [
              'Friksjonskoblinger i Kinetic',
              'Lette og tunge passive koblinger begrenser dreiemomentet for hver rem. Ved overbelastning slurer de; ved frakobling fortsetter den drevne delen av treghet. Grensen kan justeres i frie verksteder.',
            ],
          ],
        },
      ],
    },
    langflip: {
      tagline: 'Slipp å skrive ord på nytt på grunn av feil tastaturoppsett.',
      lede: 'Rett engelske og russiske ord automatisk og bytt tastaturoppsett. Angre rettelser, utelat apper og felt, og jobb uten nett.',
      links: ['Last ned'],
      groups: [
        {
          features: [
            [
              'Retting mens du skriver',
              'Fra 4. bokstav blir et ord som bare gir mening i det andre oppsettet, skrevet på nytt i det.',
            ],
            [
              'Korte ord',
              'Ord under 4 bokstaver endres ved mellomrom, Enter eller Tab, bare når det andre oppsettet gir et ekte ord.',
            ],
            ['Sifre beholdes', 'ьз3 blir til mp3.'],
            ['Angre en retting', 'Pause rett etter en retting henter ordet tilbake og husker det.'],
            ['Konverter for hånd', 'Shift+Pause konverterer det siste ordet til det andre oppsettet.'],
            [
              'Hopp over apper og felt',
              'Passordfelt, administratorvinduer og alle apper i innstillingene blir ikke rørt.',
            ],
            [
              'Oppsett på ikonet',
              'Systemfeltet viser EN eller RU for vinduet i forgrunnen, på ikonet og i verktøytipset.',
            ],
            ['Pause med et klikk', 'Et klikk på ikonet slår av rettingen, og ikonet blir grått.'],
            ['Bytt med dobbeltklikk', 'Et dobbeltklikk på ikonet bytter oppsettet for vinduet i forgrunnen.'],
            ['Start ved pålogging', 'Slås på ved første oppstart, med en bryter i menyen i systemfeltet.'],
            ['Innstillingsfil', 'Utelatte apper og ord som skal beholdes, i én TOML-fil.'],
            ['Fortsett et ord', 'Bokstaver lagt til et ord teller som resten av ordet, på dets språk.'],
            ['Appikonet', 'En marineblå А og Я på et hologramkort, på exe-filen, snarveiene og i Innstillinger.'],
            ['Installer på Windows', 'Et dobbeltklikk på Langflip.cmd bygger og installerer for brukeren.'],
            ['Systemstatusfeltmeny', 'Et høyreklikk på ikonet åpner menyen.'],
            ['Beslutningslogg', 'En loggfil viser hva Langflip bestemte for hvert ord, og hvorfor.'],
            ['Oppdatering fra GitHub', 'Ser etter en ny versjon én gang om dagen og oppdaterer seg med ett klikk.'],
            ['Velkomst ved første start', 'En dialog nevner tastene og viser hvor ikonet sitter.'],
          ],
        },
      ],
    },
    'media-organizer': {
      tagline: 'Få orden på år med spredte bilder og videoer.',
      lede: 'Sorter etter opptaksdato og sted også uten nett. Forhåndsvis flytting, angre eller gjenta og bruk samme mappestruktur som Memories.',
      links: ['Installer'],
      groups: [
        {
          features: [
            ['Skanning', 'Viser hver fil i den valgte mappen mens den går gjennom mappen.'],
            ['Opptaksdatoer', 'En medfølgende ExifTool leser dato, kamera og GPS for hvert bilde og hver video.'],
            ['Steder uten nett', 'GPS blir til en stedsmappe uten nett.'],
            ['Plan først', 'Appen viser den nye mappen og navnet for hver fil før noen fil flyttes.'],
            ['Flytting', 'Bekreftede filer flyttes, med pause, fortsett og opprydding.'],
            ['Historikk, angre og gjør om', 'Hver kjøring går i en logg og kan spilles av begge veier.'],
            ['Innstillinger', 'Målmappe, bare gi nytt navn, grupper etter sted og hjemstedet.'],
            ['Filtabell', 'Rader med status, filtre, et stedskart og en statuslinje.'],
            [
              'Selvoppdatering',
              'Sjekker ved oppstart og når du kommer tilbake, viser nedlastingen og spør så om omstart.',
            ],
            [
              'Installasjon med én kommando',
              'Én PowerShell-linje installerer siste utgivelse, uten administratorrettigheter.',
            ],
          ],
        },
      ],
    },
    'agent-skills': {
      tagline: 'Ferdigheter som får en kodeagent til å jobbe som et studio.',
      lede: 'Et sett ferdigheter for kodeagenter: skrive som et menneske, planlegge i en spesifikasjon, løse en sak, åpne en pull request og svare på gjennomgangen. Andre ferdigheter går gjennom en hel app, eller lanserer et nettsted med søk, annonser og Google Play.',
      links: [],
      groups: [
        {
          features: [
            ['Skrivestil', 'Enkel, kort tekst i hvert svar, hver commit og hvert dokument, uten AI-tone.'],
            ['Kodegjennomgang', 'En gjennomgang etter sjekkliste, med hvert funn sjekket mot koden.'],
            [
              'Gjennomgangsvinkler',
              'Én subagent per vinkel, som sikkerhet eller ytelse. Bare beviste funn kommer tilbake.',
            ],
            ['Pull requests', 'Korte PR-tekster med flytdiagrammer, og én commit per gjennomgangstråd.'],
            ['Kommentarer i gjennomgang', 'Hver tråd i gjennomgangen får én commit og et svar med SHA-en.'],
            [
              'Fra sak til sammenslåing',
              'Leser en sak, bygger den i sitt eget worktree, åpner PR-en og flytter saken.',
            ],
            [
              'Appgjennomgang',
              'Parallelle gjennomgåere per vinkel, som sikkerhet og ytelse. De trygge funnene blir rettet.',
            ],
            ['Spesifikasjon først', 'Hver funksjon starter som en spesifikasjon i repoet, og arbeidet følger den.'],
            ['Énsider', 'Først hele teksten, så et sammendrag på én skjerm øverst.'],
            ['Kommandoer via mise', 'Hver kommando går via mise, med versjonene repoet låser.'],
            ['Oversettelser', 'Hver tekst kommer på alle appens språk, i samme endring.'],
            ['Worktrees', 'Hver endring får sin egen utsjekk, ryddet bort etter sammenslåingen.'],
            ['Rask JavaScript', 'Færre rundturer og en mindre bunt, med regelen og kostnaden for hvert funn.'],
            ['Arkitektur', 'Den minste lagdelte formen for appen, med reglene håndhevet i CI.'],
            ['Monorepoer', 'Apper og pakker i ett repo, med låste verktøy og ett API-skjema.'],
            [
              'Nullstill historikken',
              'Slår historikken sammen til én ny første commit, med en bunt tatt vare på som sikkerhetskopi.',
            ],
            ['Skriv om et repo', 'Nye navn, mapper og dokumenter, med samme oppførsel.'],
            [
              'Hjelp på et nettsted',
              'Åpner hver skjerm i Chrome, fyller inn feltene den kjenner og stopper ved innlogging eller betaling.',
            ],
            [
              'Låste kjøringer',
              'Finner verktøyet som holder en port eller en fil, avslutter det og kjører steget på nytt.',
            ],
            ['Søkeoppsett', 'Search Console, Bing, et nettstedskart og statistikk for et nettsted.'],
            ['Reklame', 'AdSense og AdMob, med testannonser i debug-bygg og samtykkemeldingen.'],
            ['Google Play-release', 'En signert bunt med ny versjonskode, rullet ut til intern testing.'],
            ['Lansering i én runde', 'Søkeoppsett, reklame og Google Play-release, i den rekkefølgen.'],
            ['Markedsføring', 'De første brukerne ut fra et budsjett: budskapet, en lanseringskalender og innleggene.'],
            [
              'Oppdateringer i appen',
              'Selvoppdatering for apper installert utenfor butikken, utelatt fra Play-bygget.',
            ],
            ['Navn og domener', 'Sjekker et navn mot domener, foretaksregisteret og varemerker.'],
            ['Juridisk risiko', 'Skanner lisenser, data-SDK-er og butikkregler, og fikser de trygge funnene.'],
            ['Appikoner', '10 ikoner i stiler som passer appen, et valg i chatten, så alle størrelser.'],
            ['Demoskjermbilder', 'Demodata, skjermbilder og korte videoer til README.'],
            [
              'Butikkmedier',
              'De samme skjermbildene, videoen og ikonet på Google Play, nettstedet og installasjonsprogrammene.',
            ],
            [
              'Gjennomgang av en utgivelse',
              'Installerer den nyeste utgivelsen, går gjennom hver hovedflyt og melder per flyt.',
            ],
            ['Stemmer', 'Spiller hver tekst-til-tale-stemme, så en person kan velge én.'],
            [
              'Reddit-kommentarer',
              'Finner tråder repoet kan svare på, skriver et utkast og taster det inn i Chrome. Personen trykker Kommenter.',
            ],
            ['Stemme ved slutten av en tur', 'En kort setning sier at agenten er ferdig, venter eller spør.'],
            ['Installasjon', 'Én klon lenket inn i hver agent på maskinen. En endring når alle.'],
            [
              'Agent-hooks',
              'Klokkeslett i hver melding, sperrer for den innebygde nettleseren og arkivering, og MCP-serverne kopiert til Codex og Kimi.',
            ],
            ['Utgivelser', 'Hver push til main som består sjekkene, blir en datert utgivelse med notater.'],
            [
              'Fremdriftslinjer',
              'En lang Claude Code-tur viser hvert minutt tekstlinjer for skriptet, steget og hele oppgaven, med minuttene som gjenstår.',
            ],
            [
              'Funksjonskø',
              'Hver økt reserverer filene den endrer. Økter med felles filer venter på tur, resten pusher rett til main.',
            ],
            [
              'Arbeids- og koderegler',
              'Hver økt planlegger, leverer og rapporterer likt: først en spesifikasjon, en PR som flettes med en gang og ett skript for stegene som blir igjen til en person.',
            ],
            [
              'Finn riktig kontekst',
              'Kildekartet og ferdighetskatalogen hjelper agenter å laste bare reglene for riktig repo. Skychatter trenger tilgang til kildene.',
            ],
          ],
        },
      ],
    },
    'local-ci': {
      tagline: 'Ett skript setter opp en utviklermaskin og gjør den til CI-runner.',
      lede: 'local-ci gir en Mac eller en Windows-PC de samme utviklerverktøyene, og registrerer den så som selvdriftet GitHub Actions-runner. CI for private repoer bygger da på den maskinen uten kostnad.',
      links: [],
      groups: [
        {
          features: [
            ['Oppsett av Mac', 'Homebrew-verktøy, mise, skallet og git-oppsettet i én kjøring.'],
            [
              'Oppsett av Windows',
              'De samme verktøyene gjennom winget. En ny kjøring hopper over det som er på plass.',
            ],
            ['Selvdriftet runner', 'Maskinen bygger CI-jobber for organisasjonens repoer.'],
            ['Startknapp', 'Et dobbeltklikk starter siste versjon av CI-en.'],
            [
              'CI-statusside',
              'En lokal side viser runneren og jobbene med ett blikk, med en fremdriftslinje per release og grunnen til hver avbrytelse.',
            ],
            [
              'Avbrutte bygg',
              'Sideserveren stopper en erstattet kjøring og en release der Checks feilet. Loggen nevner hver årsak.',
            ],
            ['Skyløpere først', 'Jobber bygger på gratis skyløpere så lenge minuttene varer, så på denne PC-en.'],
            [
              'Releaser',
              'Start en app-release på CI, bygg Android-APK-er fra nyeste main og installer dem på en tilkoblet telefon. Install Dev låser også opp utviklerinnstillingene. En opprydding sletter gamle Actions-artefakter og APK-releaser etter en bekreftelse.',
            ],
            ['Oppdaterer seg selv', 'PC-en installerer hver utgivelse noen minutter etter sammenslåingen.'],
            [
              'Nettsteder',
              'Deploy site starter deploy-workflowen til hvert repo i organisasjonen med et nettsted, på main. Siden finner workflowen selv.',
            ],
            [
              'CI-trender',
              'Diagrammer over kjøringer per dag etter resultat, byggetid, ventetid på en runner og stegene som feiler oftest. Gratis, fra GitHub-API-et.',
            ],
          ],
        },
      ],
    },
    'alina-photo': {
      tagline: 'Portefølje og booking for en familiefotograf i Sydney.',
      lede: 'Et nettsted for Alina, fotograf for familier og gravide. Kundene ser galleriene hennes, booker en fotografering på stedet til en ledig tid og får bildene sine via en privat lenke.',
      links: [],
      groups: [
        {
          features: [
            ['Portefølje', 'Gallerier etter type fotografering, med fullskjermvisning og sveip.'],
            ['Booking', 'Velg fotografering, dag og ledig tid. Tider i den gylne timen har en sol.'],
            ['Spørsmål', 'Et kort skjema for dem som ikke er klare til å booke, med svar på e-post.'],
            [
              'Administrasjon',
              'Innlogging med lenke på e-post, last opp og rediger bilder, bekreft bookinger, tider og pakker.',
            ],
            ['Kalendersynk', 'Opptatte tider i Google Kalender stenger booking, og en feed viser hver booking.'],
            [
              'Skrifter',
              'Alina velger skrift for overskrifter, tekst og etiketter blant 10 gratis skrifter, eller laster opp sine egne.',
            ],
            [
              'Kundegallerier',
              'En privat lenke med små forhåndsvisninger av hele fotograferingen, med vannmerke. Kunden velger bilder å beholde og å retusjere, ser beløpet å betale og laster ned de kjøpte filene når Alina haker av for Betalt. Alina retusjerer et valgt bilde med Auto og glidebrytere.',
            ],
            ['Omtaler', 'Kunder skriver en omtale med stjerner, og bare de Alina godkjenner vises på siden.'],
            [
              'Søk',
              'Hver side har tittel, beskrivelse og bildekort for søk og lenkeforhåndsvisning. En egen side dekker Sutherland Shire.',
            ],
          ],
        },
      ],
    },
    aspirationstyle: {
      tagline: 'Portefølje- og bestillingsside for en interiørdesigner.',
      lede: 'Siden til Maria Shilova, interiørdesigner. Besøkende ser interiørene hennes og bestiller et design, og Maria styrer galleriene og tegner interiører med KI i sin egen admin.',
      links: ['aspirationstyle.ru'],
      groups: [
        {
          features: [
            ['Portefølje', 'Gallerier med interiør, objekter, materialer og dekor, med filter og fullskjermvisning.'],
            [
              'Bestill et design',
              'Et skjema på forsiden, i hvert galleri og under Kontakt sender forespørselen til Maria på e-post.',
            ],
            ['Admin', 'Maria logger inn med en kode fra en e-post og legger til gallerier, bilder og tekster.'],
            [
              'Skrifter',
              'Hun velger skrift for overskrifter og tekst blant 10 gratis skrifter med kyrillisk, eller laster opp sin egen.',
            ],
            ['KI-generator', 'Tegner et interiør ut fra en forespørsel på russisk, en stil og et bilde av rommet.'],
            [
              'Søk',
              'Yandex og Google leser tittel, beskrivelse, delingsbilde og strukturerte data på hver side. Nettstedskartet viser sidene.',
            ],
          ],
        },
      ],
    },
    medpoisk: {
      tagline: 'Priser på medisinsk forbruksmateriell i apotek og markedsplasser i Moskva.',
      lede: 'En Android-app for innkjøperen i en godkjent medisinsk virksomhet i Moskva. Ett søk sjekker apotek og markedsplasser rett fra telefonen, uten server. Den beholder apotekene i bydelene innkjøperen velger.',
      links: [],
      groups: [
        {
          features: [
            [
              'Prissøk',
              'Ett søk spør АптекаМос, Мегаптека, ДеалМед, IMSSTORE, Wildberries og Ozon samtidig, med en statuslinje per kilde. Prisene havner i én liste, billigst først. Et trykk åpner tilbudet i appen.',
            ],
            [
              'Bydeler i Moskva',
              'Knapper for de 12 bydelene og Подмосковье beholder apotekene i de valgte. T-banestasjonen gir hvert apotek sin bydel. Markedsplasser blir stående med merket levering.',
            ],
            [
              'Kart og kjøpested',
              'Skriv inn en bydel eller en stasjon, som Жулебино, eller trykk Nær meg. Hvert apotek viser avstanden, Nærmest sorterer etter den, og et kart viser laveste pris ved hver stasjon og grossistenes lagre.',
            ],
            [
              'Engrospriser',
              'ДеалМед, IMSSTORE og Кронаs daglige legemiddelliste blir med i søket med et «опт»-merke og lageret sitt. Et antall gir summen for hvert tilbud.',
            ],
            [
              'Sjekker fra nettsteder',
              'Et nettsted som ber deg bevise at du ikke er en robot, viser siden sin i et panel. Når innkjøperen har bestått, går søket videre i skjul.',
            ],
            [
              'Handleliste',
              'En stjerne lagrer varen. Sjekk alle søker etter hver lagrede vare etter tur, med fremdriften på skjermen. Den beholder den laveste prisen i de valgte bydelene.',
            ],
            [
              'Grossister',
              'Engrosportalene til Протек, Катрен, Пульс og Фармкомплект åpnes i appen og holder deg innlogget.',
            ],
            [
              'Språk og oppdateringer',
              'Appen følger språket på telefonen, og Innstillinger har 9 å velge mellom. Ved hver start ser den etter en nyere APK og tilbyr å installere den.',
            ],
          ],
        },
      ],
    },
    'app-updater': {
      tagline: 'Se gjennom og oppdater installerte Workbench Soft-apper.',
      lede: 'En Android-app viser installerte og nyeste versjoner, lar deg gjennomgå oppdateringene og installerer bekreftede oppdateringer via Shizuku.',
      links: [],
      groups: [
        {
          features: [
            [
              'Appfilter',
              'Filtrer etter navn eller pakke-ID og velg et forslag. Tøm viser hele listen. Oppdateringsgruppen omfatter også skjulte installerte apper.',
            ],
            [
              'Oppdater installerte apper',
              'Se gjennom installerte apper som trenger oppdatering, målversjoner og nedlastingsstørrelser før Shizuku starter. Manglende apper utelates; en endret utgivelse krever ny gjennomgang.',
            ],
            [
              'Egen oppdatering',
              'WBS Updater gir ut sine egne utgivelser, installerer seg selv sist i en runde, og telefonen åpner den på nytt med den nye versjonen.',
            ],
            [
              'Oppdater én app',
              'En Oppdater-knapp på hvert kort tar bare den appen til nyeste release. Et kort som feilet beholder knappen for et nytt forsøk.',
            ],
            [
              'Installer en app som mangler',
              'En utgitt app som ikke er på telefonen ennå, installeres fra kortet sitt.',
            ],
            [
              'Appliste',
              'Ett kort per utgitt APK, koblet til de installerte appene, oppdateringer først. Et studioprosjekt uten APK får en Åpne-lenke.',
            ],
            ['Lagret liste uten nett', 'Den siste release-listen vises når GitHub ikke svarer.'],
            [
              'Oppsett av Shizuku',
              'Åpner Google Play eller Shizuku for hvert steg som mangler, og kjører så oppdateringen.',
            ],
            ['Release-notater', 'Hvert kort viser release-notatene, eller commitene siden forrige release.'],
          ],
        },
      ],
    },
    ci: {
      tagline: 'Delte GitHub Actions-trinn for hvert repo.',
      lede: 'Én retting her når hvert repo ved neste kjøring.',
      links: [],
      groups: [
        {
          features: [
            ['Oppsettstrinn', 'Installerer verktøyene et repo låser i mise, så pakkene fra låsefilen.'],
            ['Dependabot-detaljer', 'Lagrer oppdateringstypen for hver Dependabot-PR til sammenslåingsjobben.'],
            [
              'Automatisk sammenslåing',
              'Slår sammen en Dependabot-PR så snart den åpnes, og sjekkene kjører på main. En hovedoppdatering venter på et menneske.',
            ],
            ['Utgivelser', 'Hver push til main som består sjekkene, blir en datert utgivelse med notater.'],
            [
              'iOS-sjekk og simulatorbygg',
              'Lister hver del som bare finnes på Android uten iOS-plan, og bygger appen for iPhone-simulatoren med skjermbilder av testflytene.',
            ],
            [
              'Affected-steg',
              'Sjekkene og utgivelsen av et produkt kjører bare når filene eller pakkene dets er endret. En push med bare dokumentasjon gir ingen utgivelse.',
            ],
          ],
        },
      ],
    },
    'git-aliases': {
      tagline: 'Korte git-aliaser, klare for alle maskiner.',
      lede: 'Hvert alias er et lite skript i ett repo, så de samme kommandoene virker på hver maskin.',
      links: [],
      groups: [
        {
          features: [
            ['git a', 'Viser hvert alias med hva det gjør.'],
            ['git sb', 'Velger en gren med uskarpt søk og går inn i dens worktree.'],
            ['git db', 'Velger grener som skal slettes, med uskarpt søk.'],
            ['Trygge installasjonsskript', 'De spør før hver endring og tar sikkerhetskopi av hver fil de redigerer.'],
            ['Lint-krok', 'Hver commit til repoet kjører lint.'],
            ['Tilbake til standardgrenen', 'git m henter og tilbakestiller hardt til standardgrenen på remote.'],
            ['Utgivelser', 'Hver push til main som består sjekkene, blir en datert utgivelse med notater.'],
          ],
        },
      ],
    },
    'gh-review-notify': {
      tagline: 'Et Mac-varsel for hver gjennomgang av pull requestene dine.',
      lede: 'GitHub sender gjennomganger på e-post, så en godkjenning kan vente i timevis. Dette verktøyet sjekker hvert 3. minutt og viser et varsel. Et klikk åpner kommentaren.',
      links: [],
      groups: [
        {
          features: [
            ['Gjennomganger og kommentarer', 'Hver gjennomgang og kommentar på de åpne PR-ene dine, innen 3 minutter.'],
            ['Forespørsler om gjennomgang', 'Et varsel når noen ber deg ved navn om å gå gjennom.'],
            ['Mange kommentarer på en gang', 'Mer enn 4 nye kommentarer på én PR kommer som 1 varsel.'],
            ['Stille første kjøring', 'Første kjøring registrerer de siste 3 dagene og viser ingen av dem.'],
            ['Filter for roboter', 'Kommentarer fra roboter holdes stille med mindre du slår dem på.'],
            ['Status og test', 'Ett flagg skriver ut tilstanden, et annet sender et testvarsel.'],
            ['Utgivelser', 'Hver push til main som består sjekkene, blir en datert utgivelse med notater.'],
          ],
        },
      ],
    },
    'site-sources': {
      tagline: 'En Chrome-utvidelse som lagrer kildene til enhver side som én zip.',
      lede: 'Trykk Last ned i vinduet og se linjen fylles. Siden, hver fil den lastet og originalkoden fra kildekartene havner i én zip under Nedlastinger.',
      links: [],
      groups: [
        {
          features: [
            [
              'Last ned fra vinduet',
              'Ikonet åpner et vindu med nettstedet og en Last ned-knapp. Det fortsetter når vinduet lukkes.',
            ],
            ['Fremdriftslinje', 'Teller filene den finner, og fylles så med 12 av 40 lastet ned og de som feilet.'],
            ['Én zip', 'Gjeldende HTML og hvert skript, stilark, bilde og skrift, ordnet som på serveren.'],
            ['Originalkilder', 'Hvert kildekart med kode gir tilbake .ts-, .tsx- eller .vue-filene.'],
            ['Språk', 'Vinduet følger språket i Chrome.'],
          ],
        },
      ],
    },
    'open-in-remote-repo': {
      tagline: 'En VS Code-utvidelse som åpner en fil på GitHub, GitLab eller Bitbucket.',
      lede: 'En fork av Open in GitHub av Stanislav Sysoev. Den åpner eller kopierer lenken til filen, blame eller historikken, med de valgte linjene markert.',
      links: ['Marketplace'],
      groups: [
        {
          features: [
            ['Fil, blame og historikk', 'Åpner hver av dem på den eksterne verten, med de valgte linjene.'],
            ['Kopier en lenke', 'De samme lenkene går til utklippstavlen, med et varsel som viser URL-en.'],
            ['Fra utforskeren', 'Et høyreklikk på en fil eller mappe åpner eller kopierer lenken.'],
            ['Main eller master først', 'Lenkene peker på en gren som allerede har filen.'],
            ['Verter og tilordnede URL-er', 'GitHub, GitHub-servere, GitLab, Bitbucket og Bitbucket Server.'],
            ['Språk', 'Kommandoer, innstillinger og meldinger følger visningsspråket i VS Code.'],
          ],
        },
      ],
    },
    archon: {
      tagline: 'Studioets oppstarter som gir arbeid til kodeagenter.',
      lede: 'Archon samler hele arbeidsmappen i ett vindu. Den åpner hver app på telefonen eller PC-en, gir Claude Code oppgaver i en konsoll per repo og viser hva som kjører akkurat nå.',
      links: [],
      groups: [
        {
          title: 'På hver side',
          features: [
            ['Spør Archon', 'En talt eller skrevet kommando velger verktøyet og åpner fanen.'],
            ['Kjørelinje', 'Hver jobb som kjører, med tid brukt og tid igjen.'],
          ],
        },
        {
          title: 'Hver dag',
          features: [
            [
              'Installer Lumiere på flere enheter',
              'Én Windows-snarvei oppdaterer PC-en, LG-TV-ene og tilkoblede Android-enheter. Deretter vises resultatet for hver plattform.',
            ],
            ['Apper', 'Installer, oppdater og åpne hver app på telefonen, TV-en eller PC-en.'],
            ['Reklame på denne telefonen', 'Skjuler reklamen eller viser testreklame, i alle apper eller én.'],
            ['Gjøremål', 'De åpne punktene i hver TODO.md går til en agent med ett trykk.'],
            ['Økter', 'Agentøkter som stoppet for tidlig, fortsetter med ett kryss.'],
          ],
        },
        {
          title: 'Repoer',
          features: [
            ['Agenter', 'Kryss av repoer, velg en oppgave som en revisjon, og hvert får en konsoll.'],
            ['Dokumenter', 'README, docs og spesifikasjoner for hvert repo, med diagrammene tegnet.'],
            ['Regler', 'Reglene hver agent leser, og hullene i hvert repo.'],
            ['Grener', 'Hver gren og worktree, med behold, flett eller slett.'],
            ['Pakker', 'Hver pakke med nyeste versjon, oppdatert av en agent.'],
            ['Agentkontekst', 'Sjekker regler og ferdigheter i valgt repo uten å endre agentinnstillinger.'],
          ],
        },
        {
          title: 'Tjenester',
          features: [
            ['CI, Reddit og Memories', 'Sidene til CI, Reddit Desk og NAS-indekseren i faner.'],
            [
              'Sanger',
              'songfactory-pipelinen som fliser: slå av og på, still inn, kjør én alene eller lag en hel video fra et tema.',
            ],
          ],
        },
        {
          title: 'Innstillinger',
          features: [
            ['Stemmer', 'Velger stemmen hver agent snakker med.'],
            ['Nøkler', 'Alderen til hver CI-hemmelighet, og fornyelse gjennom en agent.'],
          ],
        },
        {
          title: 'PC-en',
          features: [
            ['Archon på mobilen', 'Archon i tailnet, åpnet på mobilen som en app.'],
            ['Gjenopprett en PC', 'Ett skript henter tilbake kloner, regler, hooks og verktøy på en ny PC.'],
            ['Flytt arbeidsmappen', 'Flytter hver klon til en ny mappe og retter hvert sted som nevner den gamle.'],
            ['Synkroniser repoene', 'Kloner repoene som mangler og henter resten, 8 om gangen.'],
          ],
        },
      ],
    },
    'agent-skills-private': {
      tagline: 'Organisasjonens regler og ferdigheter oppå Agent Skills.',
      lede: 'Ferdighetene knyttet til organisasjonen workbench-soft. De flytter repoer, setter opp CI, fornyer hemmeligheter og får hver agentøkt til å planlegge, levere og rapportere likt.',
      links: [],
      groups: [
        {
          features: [
            ['Flytt et repo', 'Flytter et repo til organisasjonen og gjør det privat, med gratis CI beholdt.'],
            [
              'CI og releaser for hvert repo',
              'Sjekker at hvert repo har Checks og Release, og legger til det som mangler. En release bygges ved siden av Checks og publiseres når de består.',
            ],
            ['Forny hemmeligheter', 'Fornyer CI-hemmeligheter og nøkler, app for app.'],
            [
              'Arbeidsregler',
              'Installatøren deler private regler og ferdighetskatalogen med lokale agenter, også OpenCode.',
            ],
            [
              'MCP-gateway',
              'Én gateway-server står for serverne til Google Play, GitHub, AdMob, AdSense og Reddit, så en økt viser 7 verktøy i stedet for 238.',
            ],
            ['Utgivelser', 'En datert utgivelse for hver grønne push til main.'],
            ['Funksjonskø', 'Økter på samme app bytter på delte filer, og det kommer én utgivelse til slutt.'],
            [
              'Kontinuerlig forbedring',
              'Åtte ChatGPT-oppgaver hver time dekker design og brukervennlighet, tilgjengelighet og lokalisering, ytelse, bygg og CI, arkitektur, pålitelighet, sikkerhet og kvalitet.',
            ],
          ],
        },
      ],
    },
    'memories-demo-webdav': {
      tagline: 'En eksempel-NAS med bilder til Google Play-gjennomgangen.',
      lede: 'En WebDAV-server med eksempelbilder, så en Google Play-kontrollør kan logge inn i Memories uten egen NAS. Den kjører som Cloudflare Worker på gratisplanen.',
      links: [],
      groups: [
        {
          features: [
            ['Eksempelbibliotek', '42 bilder og 2 videoer fra 2015 til 2025, noen med kartnåler.'],
            ['Innlogging', 'Én kontrollørinnlogging, slik en ekte NAS spør etter den.'],
            ['Opplasting og sortering', 'Opplasting og flytting virker, og en nattlig jobb rydder.'],
          ],
        },
      ],
    },
    'memories-windows': {
      tagline: 'Den første Memories: en app i systemfeltet med en synkroniseringstjeneste på NAS-en.',
      lede: 'En tjeneste i Docker på NAS-en leste datoen for hvert bilde inn i en database per dag. Windows-appen ventet i systemfeltet og åpnet bildene tatt på denne dagen. Mobilappen erstattet den.',
      links: [],
      groups: [
        {
          features: [
            ['Systemfeltet', 'Appen venter i systemfeltet. Et klikk åpner galleriet.'],
            ['Daglig påminnelse', 'Én gang om dagen kaller et varsel deg til dagens bilder.'],
            ['Galleri etter periode', 'Velg en dag eller et spenn av år, og bildene lastes mens du blar.'],
            ['Bildevindu', 'Ett bilde stort, med neste og forrige én tast unna.'],
            ['Detaljer og kart', 'Kameradetaljene og stedet på et kart.'],
            ['Send', 'Valgte bilder sendes i én handling.'],
          ],
        },
      ],
    },
    shuttrix: {
      tagline: 'Gjør mobilen til et kreativt kamera med manuell kontroll.',
      lede: 'Fotografer stjerner, månen, portretter, makro og lange eksponeringer. Bruk enkle skyveknapper eller manuell fokus, ISO, lukker og hvitbalanse, RAW og bilderedigering.',
      links: ['App Store'],
      groups: [
        {
          features: [
            ['Enkel og Pro', 'En glassbryter øverst velger modus. En ny installasjon åpner i Enkel.'],
            [
              'Enkel modus',
              'Objektivknapper over en zoomglidebryter, så Lys, Varme og Farge. Modusene ligger øverst, så utløseren står alene under tommelen.',
            ],
            ['Natt', 'Telefonen bygger bildet av flere bilder mens en linje fylles.'],
            [
              'Astro',
              'Nattehimmelen på frihånd: skarpe stjerner, Melkeveien og en mørk himmel i stedet for grå eller oransje.',
            ],
            ['Måne', 'Zoomer til 10x og eksponerer for månen, så havene og kraterne vises i stedet for en hvit flekk.'],
            ['Lang eksponering', 'Gjør bevegelse uskarp: silkevann, lysspor, en folkemengde som blekner.'],
            [
              'Portrett',
              'Det du trykker på blir skarpt, nært eller 10 m unna, person eller ting. Resten blir mykt, og en glidebryter setter uskarpheten.',
            ],
            ['Mini', 'Et tilt shift-lekeuttrykk i bilder og video, med uskarpheten synlig i forhåndsvisningen.'],
            ['Makro', 'En bille eller en dråpe fra 2 til 3 cm, så stor som telefonen tillater, med bildebredden i mm.'],
            ['Panorama', 'Et bredt bilde fra en langsom vending, satt sammen på telefonen.'],
            ['Sakte film', 'En video i 120 eller 240 bilder i sekundet som spilles av langsomt.'],
            [
              'Tidsforløp',
              'Ett bilde hvert halve sekund, spilt av 15 ganger raskere: skyer, solnedganger, folkemengder.',
            ],
            [
              'Objektiver',
              'En knapp per objektiv på telefonen, over én zoomskala. En selfie zoomer etter personene i bildet.',
            ],
            [
              'Fokus',
              'AF-C følger et motiv i bevegelse og ansikter. Et trykk fokuserer på et punkt, og fokusrammen kan dras.',
            ],
            [
              'Fokusmarkering',
              'Tynne grønne linjer markerer de skarpe kantene i forhåndsvisningen. Bilder og videoer blir uten dem.',
            ],
            ['Hvitbalanse', 'Auto, forvalg eller kelvin på et hjul.'],
            [
              'Eksponering',
              'ISO og lukkertid automatisk eller manuelt. Lys og EV bruker hele kameraets kompensasjonsområde. Auto gjør mørke scener mørkere.',
            ],
            [
              'Autojustering',
              'Én knapp i enkel modus, eller et trykk på bildet, stiller Lys, Varme og Farge for motivet.',
            ],
            ['Farge', 'Én metning for COLOR-hjulet og Farge-glidebryteren.'],
            [
              'Foto, video og blits',
              'Vanlig Foto utløses ved berøring uten ekstra fokusventing eller en senere bildeserie. Blits, RAW og maskinvarereserve kan ta bildet senere. Hold for video.',
            ],
            ['Sted og kameradata', 'Hvert bilde bærer hvor og hvordan det ble tatt, som EXIF-tagger.'],
            ['Bilde- og videostørrelse', 'Innstillingene velger størrelsen på bilder og video.'],
            [
              'Bildeformat og originaler',
              'WebP, JPEG, PNG eller RAW + JPEG, og om du vil, kameraoriginalen og en kopi med bare farge.',
            ],
            [
              'Flerbildefoto',
              'Et vanlig foto slår sammen 5 raske bilder til ett, med halvparten så mye støy og skarpere kanter.',
            ],
            [
              'Forbedre bilder',
              'Enhance forsterker farger, skarphet og skygger. Av bruker en fast sRGB-kurve på støttede vanlige kameraer. Natt og andre kameraer beholder egen behandling.',
            ],
            [
              'Raw-bilde',
              'Lager bildet av sensorens råbilder fram til trykket, med mindre støy og mer detaljer. Et rom foran et lyst vindu blir lyst. På som standard.',
            ],
            ['QR-koder', 'En kode i forhåndsvisningen får klammer og en knapp for å åpne den.'],
            ['Klokke', 'Klokkeslettet øverst til venstre, der telefonens klokke pleier å stå, unna knappene.'],
            [
              'Galleri',
              'Del valgte bilder og videoer samlet. Kameraets miniatyr oppdateres etter sletting i galleriet.',
            ],
            [
              'Plus',
              'Hver Plus-modus gir 3 gratis bilder: Astro, Måne, Lang lukker, Makro, Mini, Minivideo, Sakte film og Tidsforløp. Kameraet viser hvor mange som er igjen, og et gratis bilde blir i galleriet. Ett kjøp åpner hver modus uten grense og skjuler reklamen.',
            ],
            ['Reklame', 'Ett banner under gallerirutenettet. Et engangskjøp fjerner det.'],
            [
              'Rediger bilder',
              'Den felles editoren i Memories og Shuttrix beskjærer, roterer, tegner og legger til tekst. Lagre erstatter filen, og Lagre kopi skriver en ny JPEG.',
            ],
            ['Hurtigstart', 'To trykk på av/på-knappen åpner Shuttrix, også over låseskjermen.'],
            ['Oppdateringer', 'Et bygg utenfor en butikk henter ny versjon fra GitHub.'],
            [
              'Feilrapporter',
              'Innstillinger sender den siste loggen med et notat. Etter et krasj sender neste oppstart loggen fra det øyeblikket.',
            ],
            ['Språk', 'På 9 språk, etter telefonen eller nettleseren.'],
            [
              'Lys, uskarphet og skrifter',
              'Eksponering fra −6 til +6 EV, fargetone, skygger og høylys. Elliptisk bakgrunnsuskarphet og tilt-shift har justerbart skarpt område. Tekst tilbyr skrifter med og uten seriffer og fast bredde. Opptaksinnstillinger er utelatt.',
            ],
            [
              'iPhone-app',
              'Det samme kameraet på iPhone: hjulene, RAW og ProRAW, de sammensatte modusene og kjøp via App Store. Det er i App Store. Av/på-knappen og låseskjermen blir på Android.',
            ],
          ],
        },
      ],
    },
    farnear: {
      tagline: 'Mer enn en videosamtale: tilbring tid sammen.',
      lede: 'Inviter familie og venner via lenke uten konto. Tegn på en felles tavle, se videoer, del bilder og dokumenter, spill eller hold undervisning.',
      links: ['farnear.workbench-soft.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Installer Farnear',
              'En installasjonsknapp og en lenke til familien. Ikonet åpner lagrede rom og lar deg starte eller bli med i en samtale.',
            ],
            [
              'Samtaler via lenke',
              'En lenke er rommet. Oppretteren kobles til med en gang. Gjestene velger mikrofon, kamera og høyttaler.',
            ],
            ['Gjenopprett en brutt samtale', 'En brutt samtale prøver 3 ganger på nytt, og tilbyr så Prøv igjen.'],
            [
              'Tilbake til samtalen',
              'Byttet app? Lenken kobler til igjen uten knapp, og forsiden viser «Tilbake til samtalen».',
            ],
            ['Relé for blokkerte nett', 'Cloudflare TURN tar over når den direkte veien mellom nettene feiler.'],
            [
              'Del samtalelenken',
              'Alle i samtalen kan kopiere lenken, eller sende den med Gmail, e-post, WhatsApp, Telegram eller en annen app.',
            ],
            [
              'Bli med med romkode',
              'En kode på 6 tegn, lest opp eller skrevet på startsiden, åpner samtalen mens noen er i den.',
            ],
            ['Lagrede rom', 'En romlenke lagret under et navn, som Mamma. Samme lenke virker hver gang.'],
            [
              'Tavle',
              'Alle tegner med penn, merkepenn eller en laser som viskes ut. Et drag tegner linje, pil, rektangel eller sirkel. Egne streker kan slettes og angres, og hver person zoomer inn på en side på sin egen skjerm.',
            ],
            [
              'Del et bilde eller en video',
              'Én person laster opp et bilde eller en video på opptil 100 MB. Alle ser det og tegner oppå.',
            ],
            [
              'Musikk på tavla',
              'En musikkfil viser spektrogrammet sitt med logaritmisk frekvensakse, med bitrate, samplingsfrekvens og kodek over. Spilleren til den som deler, spiller den for alle.',
            ],
            [
              'Undervisning',
              'Et undervisningsrom: lysbilder klare før samtalen, låst penn, tidtaker, og elevene følger siden og zoomen. Lysbildene beholder strekene til neste time, kan eksporteres til en annen enhet, og eleven får bare nye filer.',
            ],
            [
              'Oppgaver i timen',
              'Et raskt spørsmål med ja eller nei eller opptil 4 svar, en egen skrivebok for hver elev som læreren ser i et rutenett, og ord og stempler elevene drar på plass.',
            ],
            [
              'Kontakter og ringing',
              'Et trykk på en person ringer telefonen deres, med Svar og Avvis. Uten registrering. En tekstmelding kommer som et varsel.',
            ],
            [
              'Reklame og fjerning',
              'Reklame rundt samtalen, ingen under den. Ett kjøp for A$2.99 fjerner den i kjøperens rom.',
            ],
            [
              'Farnear Pro',
              'Tavla er gratis. YouTube sammen, filer på tavla, timer og fargelegging åpner seg gratis i 3 samtaler hver. Ett kjøp til A$5.99 på Android fjerner grensen og reklamen.',
            ],
            ['Android-app', 'Nettappen i et Android-skall, med signerte APK- og AAB-releaser og daterte versjoner.'],
            [
              'iPhone-app',
              'Den samme appen på iPhone, med kjøp gjennom App Store og delingsarket på iPhone. Den er i App Store.',
            ],
            ['Språk', 'På 9 språk, etter telefonen eller nettleseren.'],
            ['Appikon', 'En neonportal formet som en telefon, på Android og nettet.'],
            [
              'Samtalescenen',
              'Samtalen fyller vinduet. Én flis er stor, resten står i en stripe. Et trykk fester en flis stort. I enhetsdetaljene til en annen deltaker kan du bytte mikrofonen eller kameraet deres.',
            ],
            [
              'Del skjerm',
              'Én person deler en skjerm, et vindu eller en fane. De andre ser den stort og tegner over den.',
            ],
            [
              'Ta et bilde',
              'Lagrer samtalen med tavlen og delt skjerm som PNG i Nedlastinger. Bildet blir på enheten.',
            ],
            ['Navnet ditt', 'Navnet de andre ser på flisen din. Endre det på startsiden eller i Innstillinger.'],
            ['Videobakgrunn', 'Gjør rommet bak deg uskarpt, eller sett inn en tegnet scene eller ditt eget bilde.'],
            [
              'Transkripsjon og sammendrag',
              'Én enhet skriver ned det hver person sier. Teksten blir med den lagrede samtalen, med et sammendrag per samtale.',
            ],

            [
              'Gjenopprett medier som har stoppet',
              'Innkommende lyd og video sjekkes hver for seg. Ved stopp gjenopprettes forbindelsen uten å laste siden på nytt, med et begrenset antall forsøk.',
            ],
            ['Felles navn på samtaler', 'Romnavnet synkroniseres mellom deltakerne og lagres sammen med lenken.'],
            [
              'Delte dokumenter på tavlen',
              'Del PDF eller PowerPoint, bla sammen og fjern filen mens tegningene blir værende.',
            ],
            [
              'Tekst på tavla',
              'T-knappen skriver tekst på tavla, over en fil eller en skjerm. Alle ser den og kan rette, viske ut eller angre den.',
            ],
            [
              'Stempler på tavlen',
              'En stjerne, en hake, et kryss, et hjerte eller et Bra jobba-merke havner på tavlen med et trykk, i fargen og størrelsen du har valgt, for alle.',
            ],
            [
              'Tavlesider',
              'Ny side åpner en tom side på tavlen for alle. Pilene blar mellom sidene, og hver side beholder strekene sine.',
            ],
            [
              'Fargelegging',
              'En katt, en fisk, et hus, en bil og en blomst å fargelegge. Et trykk med Fyll farger et felt for alle.',
            ],
            [
              'Bondesjakk',
              'Et spill for 2 på tavlen. Hver skjerm viser hvem sin tur det er, hvem som vant og vinnerrekken.',
            ],
            [
              'YouTube sammen',
              'En limt inn YouTube-lenke spilles av på tavlen for alle. Spill av, pause og hopp på én enhet flytter alle.',
            ],
            [
              'Kontakter og rom',
              'Startsiden viser kontakter og rom. En kontakt er en person, et rom er en lenke flere åpner.',
            ],
            [
              'Søk og forhåndsvisning av lenke',
              'Søkemotorer leser startsiden på 9 språk. En delt lenke viser ikonet og navnet til Farnear.',
            ],
            [
              'Meldinger i samtalen',
              'En Meldinger-knapp i samtalen sender korte linjer som kommer fram selv når videoen ikke kobler til.',
            ],
            ['Knappehint', 'Hver ikonknapp viser navnet sitt når du holder musen over eller trykker lenge.'],
            [
              'Lukk Farnear og trekk tilbake tillatelsene',
              'En av-knapp avslutter samtalen og ringingen. Fra Android 13 trekker appen også tilbake tilgang til kamera, mikrofon og varsler.',
            ],
            [
              'Reaksjoner og hender i været',
              'Et hjerte, klapp, latter, fest eller fyrverkeri stiger fra flisen din og over tavlen. En hånd i været blir til du senker den.',
            ],
            [
              'Gjenopprette en invitasjon',
              'Avbryt eller endre søket etter en romkode mens det pågår. Hvis kopiering eller deling mislykkes, kan du velge hele invitasjonsteksten og sende den manuelt.',
            ],
          ],
        },
      ],
    },
    skyaltar: {
      tagline: 'Oppdag stjernehimmelen gjennom gamle kulturer.',
      lede: 'Pek mobilen mot himmelen for å finne stjerner, planeter og stjernebilder. Utforsk legender og illustrerte kulturtemaer med stemningsmusikk.',
      links: ['Astrologiguide', 'App Store'],
      groups: [
        {
          features: [
            [
              'Himmelvisning',
              'Stjerner, solen, månen, planetene og 88 stjernebilder over kameraet, eller snudd med hånden. Et kompass viser nord, opp og ned.',
            ],
            [
              'Klokke',
              'En rolig klokke med dato øverst på himmelen, i temaets skrift. Den dempes sammen med knappene.',
            ],
            [
              'Kamerastjerner',
              'Kamerabildet holdes dempet. Stjernene i det blinker med et spor av gnister og lyser gull når de stemmer med himmelen.',
            ],
            [
              'Kulturtemaer',
              '19 kulturer, fra Hellas og Roma til inkaene, Sumer, steinalderen og den keltiske alvelunden. Galleriet viser de 28 bildene til hver.',
            ],
            [
              'Bakgrunnsmusikk',
              'Hver kultur spiller sitt eget rolige spor på sine gamle instrumenter, Hellas sangen «Sky Altar» av Lyrienne. Skru musikken av, eller spill egne filer eller en hel mappe.',
            ],
            ['Reklame og reklamefritt', 'Reklamen holder seg unna himmelen. Et engangskjøp på $2.99 fjerner den.'],
            [
              'Sky Altar Pro',
              'Ett kjøp til A$4.99 låser opp 18 flere kulturer, egen musikk, og hvert tips i I dag og Match i Dine stjerner. Reklamen forsvinner. Uten Pro er én Pro-kultur gratis hver natt, I dag viser det første tipset, og Match åpner for 3 par.',
            ],
            ['Appspråk', 'Skjermene og navnene på stjernebildene på 9 språk.'],
            [
              'Oppdateringer fra GitHub',
              'Android-appen finner en ny versjon og installerer den. Innstillinger har «Se etter oppdateringer».',
            ],
            [
              'Astrologi',
              'Sveip inn fra venstre for fødselshoroskopet, dagens tips og en match-score. Dagens stjernetegn lyser på himmelen.',
            ],
            ['Gå til stjernebilde', 'Søk etter et stjernebilde på navn, og himmelen snur seg mot det du trykker på.'],
            [
              'Stjernebildemyter',
              'Hvert stjernebilde har et kort med myten fra temaets kultur, hva du kan se og de klareste stjernene med avstanden. Galleriet snur himmelen dit. Et trykk på et stjernebilde viser figuren temaet tegner, og en knapp leser myten høyt.',
            ],
            [
              'Lange lister',
              'På Android drar en finger rulleknotten i stjernebildelisten og temagalleriet til hvilket som helst punkt.',
            ],
          ],
        },
      ],
    },
    memoire: {
      tagline: 'Lær ord som sitter, på noen minutter om dagen.',
      lede: 'Lær engelsk eller russisk med repetisjon over tid, bilder, lyd og samtale. Legg til egne ord og synkroniser fremgangen.',
      links: ['App Store'],
      groups: [
        {
          features: [
            ['Ordrunder', 'Korte runder med kort: ord som skal repeteres først, nye imellom.'],
            ['Måter å spørre på', 'Et kort spør om betydningen, ordet, det du hørte eller stavingen.'],
            ['Legg til et ord', 'Skriv et ord og få kort med oversettelser og eksempler.'],
            ['Bilder', 'Et kort viser bildet fra ordets Wikipedia-artikkel.'],
            ['Innebygde ord', 'Rundt 8 000 engelske ord med CEFR-nivå og russiske oversettelser.'],
            ['Nivåtest', 'Opptil 6 runder ja eller nei på ekte og oppdiktede ord setter nivået.'],
            ['Emner', '14 emner som IT, reise, mat og barneord.'],
            ['Påminnelser', 'Lokale varsler til faste tider, bare når ord venter.'],
            ['Mine ord', 'En liste med kort, med søk, stjerner og sletting.'],
            ['Utseende og språk', 'Lyst og mørkt tema, og skjermene på 9 språk.'],
            ['Samtaleøving', 'En chat om en scene som en kafé eller et jobbintervju, på elevens nivå.'],
            ['Synk mellom enheter', 'De samme kortene på telefon, nettbrett og nettleser, koblet med en kode.'],
            ['Widget på startskjermen', 'Antall ventende ord og ett ord med betydningen.'],
            [
              'Annonser og fjern annonser',
              'Et banner og en fullskjermsannonse på Android. Ett kjøp fjerner dem. En Fjern reklame-brikke ligger over banneret.',
            ],
            [
              'Lyd',
              'Ordene spilles fra telefonhøyttaleren på full styrke. Innstillingene lar deg bruke Bluetooth eller systemvolumet.',
            ],
            [
              'Memoire Pro',
              'Ett kjøp til A$5.99 på Android åpner samtaleøving, synk, widgeten og alle 14 emnene, og fjerner reklamen. Uten Pro får du 3 samtaler i uken og ett Pro-emne gratis hver uke.',
            ],
            [
              'Oppdateringer',
              'APK-en fra GitHub sier fra når en ny Memoire er ute, laster den ned og åpner Android-installasjonen.',
            ],
          ],
        },
      ],
    },
    'lumiere-player': {
      tagline: 'Film, musikk og lydbøker fra egne filer i én spiller.',
      lede: 'Bla i mapper, USB og nettverksdisker uten å sette opp bibliotek. Søk med stemmen på støttede enheter og fortsett avspillingen på mobil, TV eller datamaskin.',
      links: [],
      groups: [
        {
          features: [
            [
              'Mapper og avspilling med en gang',
              'Åpner rett i et mappetre fra telefonen, USB-pinner og NAS, og spiller en fil uten oppsett eller skanning. Filen som spilles, forblir markert mens du blar. Når du åpner en fil fra Utforsker eller Finder, åpnes mappene og listen ruller til filen. Spilles nå i musikkfeltet går tilbake til gjeldende sang. Når en annen sang starter, åpnes mappene og listen ruller til sangen. Pause og fortsett beholder rulleposisjonen.',
            ],
            [
              'Valgfritt bibliotek og NAS-søk',
              'Finner NAS-en på nettverket, så du bare skriver innloggingen, og lar deg krysse av for delte mapper. Mapper for filmer, serier, tegnefilm, musikk og lydbøker er valgfrie og fyller søket.',
            ],
            ['Fortsett', 'Hver fil husker posisjonen, og listen viser hvor langt du kom.'],
            ['Undertekster og lyd', 'Innebygde spor og filer i samme mappe, kyrillisk også.'],
            ['Kontroller', 'Hopp 10 eller 30 sekunder, endre fart, tilfeldig og gjenta.'],
            ['Oppdateringer', 'Finner nye utgivelser på GitHub ved oppstart eller under Oppdateringer.'],
            ['Reklame', 'Et banner på startskjermen, med en engangs opplåsing i Play-bygget.'],
            ['Språk', 'På 9 språk, etter telefonen eller nettleseren.'],
            [
              'Berøring på telefonen',
              'Trykk for panelet, dobbelttrykk på en side for å hoppe, dra for å spole, sveip for lysstyrke og volum, og en berøringslås.',
            ],
            [
              'Spillerknapper',
              'Kompakte knapper gir mer plass til filmen. Ekstra handlinger ligger under …, og festede knapper og rekkefølgen lagres. Ned går til neste rad og skjuler panelet fra nederste rad.',
            ],
            ['Hopp over sponsorer', 'Videoer lagret med yt-dlp hopper over SponsorBlock-sponsordelene.'],
            [
              'Telefonhøyttaler',
              'På telefonen spilles videoen fra høyttaleren på full styrke, også med Bluetooth. Bluetooth og systemvolum slås på i innstillingene. Spiller en Bluetooth-enhet ingen lyd, som en bil på radio, går lyden tilbake til telefonens høyttaler.',
            ],
            [
              'Utseende',
              'Et rolig, mørkt utseende i Google TV-stil, hvitt fokus og en spiller som passer på telefonen.',
            ],
            ['Musikkbibliotek', 'Mapper på mobilen, USB og NAS i ett bibliotek, skannet i bakgrunnen.'],
            [
              'Musikkspiller',
              'Artister og Sanger ligger på startskjermen ved siden av stasjonene. Spillerlinjen blir på hver skjerm unntatt video, med brødsmuler og sortering etter artist. Livespor hoppes over, på som standard.',
            ],
            [
              'MusicBrainz og YouTube',
              'Hey Lumi spiller en sang, en artist eller en stil som ingen mappe har. MusicBrainz finner sangene, og YouTube spiller dem.',
            ],
            [
              'Lydbøker',
              'Bokmapper etter forfatter, hver bok med omslag og fremdrift. En bok fortsetter der den stoppet, litt tidligere etter en pause. Etter et feil hopp fortsetter kapittelet på samme sted.',
            ],
            [
              'Videobibliotek',
              'Videomapper viser serier, sesonger og episoder, også med rotete filnavn. Si «Hey Lumi, spill tegnefilmer» eller en serie med sesong og episode. Søket finner filmer og sanger, skrevet eller sagt til Google TV-fjernkontrollen. Søket finner også en film etter regissør, skuespiller, sjanger eller år. LG-TV-en lagrer disse dataene på NAS-en.',
            ],
            ['Finn tabulatur', 'Med Guitar Upscale åpner en gitarknapp tabulaturen til sangen som spilles.'],
            [
              'Google Play-versjon',
              'Google Play oppdaterer den, og medietillatelser erstatter tilgang til alle filer.',
            ],
            [
              'Talekommandoer',
              'Si Hey Lumi, så play og en sang, eller volume 40, på engelsk eller russisk, også med låst telefon. En puls viser at den lytter. Turn on Bluetooth kobler til høyttaleren eller hodetelefonene og sier navnet. Play the last album of In Flames spiller det albumet, og et årstall som 2016 spiller albumet fra det året.',
            ],
            [
              'Musikk på nett',
              'I APK-en fra GitHub spiller Hey Lumi en sang, en artist, et album eller en stil som ingen mappe har, funnet i MusicBrainz-katalogen.',
            ],
            [
              'Lumiere Pro',
              'Ett kjøp låser opp talekommandoer og Hey Lumi og fjerner reklamen. Stemme er gratis de første 7 dagene.',
            ],
            [
              'App for LG webOS',
              'En webOS-app for LG-TV viser USB-pinner og NAS-mapper som et tre, finner NAS-en på nettverket så du bare skriver inn påloggingen, og spiller av med knapper på skjermen, valg av undertekster og lydspor, og en filmtittel sagt inn i Magic Remote. Ved første oppstart velger du mappene med filmer, serier, tegnefilmer, musikk og lydbøker, og treet viser dem etter type. Lumiere holder indeksen oppdatert selv, og en tittel som Paddington starter med en gang.',
            ],
            [
              'App for Windows og Mac',
              'LG TV-appen som skrivebordsapp for Windows og Mac. Den viser hjemmemappen, hver disk og hver NAS, og spilles av med tastatur eller mus. På Windows oppdaterer den seg selv. Den starter med «Åpne filer» og «Åpne en mappe», som spiller med en gang, og tar bibliotekmapper per medietype gjennom systemdialogen.',
            ],
            [
              'Fortsett å se',
              'Opptil 20 nylige filmer, episoder og bøker med fremdrift. En rad fortsetter der du stoppet, og en ferdig episode foreslår den neste.',
            ],
            [
              'Filmpreg',
              'Et lett bevegelig korn over bildet, husket til neste film. Google TV bytter også til filmens egen bildefrekvens.',
            ],
            [
              'Fangede sanger',
              'Hver sang SongCatcher fanger havner i Likte sanger, også når appen er lukket. En sang som ingen mappe har, spilles fra YouTube.',
            ],
            [
              'Titler på filmer, serier og bøker',
              'Russisk og engelsk tittel med år fra Wikidata, og filnavnet i liten grå skrift under.',
            ],
            [
              'Skanning av biblioteket',
              'En linje over startlisten viser mappen som leses nå, mappene som er ferdige og tiden som er igjen, med en fremdriftslinje. Mapper på ulike enheter skannes samtidig. «Stopp skanningen» og «Skann biblioteket på nytt» ligger i Innstillinger. Telefonen, Google TV, LG-TV-en og skrivebordsappen oppfører seg likt.',
            ],
            [
              '«Spill alle» og «Stokk alle» på en mappe',
              '«Spill alle» og «Stokk alle» er ikonknapper til høyre på hver mapperad, enten mappen er åpen eller lukket. «Spill alle» spiller hver film eller sang i mappen og i mappene inni den, i treets rekkefølge. «Stokk alle» spiller de samme filene i tilfeldig rekkefølge.',
            ],
            [
              'Brødsmuler og ett nivå opp eller ned',
              'En rad med knapper over hver liste viser stien til nivået du er på, og et trykk på en knapp hopper dit. «Opp», Tilbake på fjernkontrollen eller Escape går ett nivå opp, og raden du kom fra får fokus.',
            ],
            [
              'Lumiere som standardspiller',
              'Velg Lumiere én gang under «Åpne med», så spilles en film eller en sang fra en filbehandler, Nedlastinger, en chat eller Utforsker med en gang i Lumiere, uten at biblioteket skannes. På telefonen, Google TV, Windows og Mac. LG-TV-en gir ingen app filtyper.',
            ],
            [
              'Fire hovedvisninger og innholdsfilter',
              'Nylig / Fortsett, Likte, Enheter og Bibliotek er alltid synlige. Filtrer filmer, serier, tegnefilmer, musikk eller lydbøker uavhengig av visningen; Tilbake fra en hovedvisning går til Nylig.',
            ],
            [
              'Spoling med hodesett',
              'Neste og Forrige via Bluetooth spoler gjeldende medium. Auto bruker fem sekunder per trykk og øker holdte kommandoer til trinn på opptil 120 sekunder; faste trinn kan velges. Utstyret må levere kommandoen.',
            ],
          ],
        },
      ],
    },
    'property-trends': {
      tagline: 'Finn boligområder du har råd til, og følg prisutviklingen.',
      lede: 'Sammenlign salgspriser og leie på et Australia-kart, filtrer etter budsjett og boligtype, se prishistorikk og åpne aktuelle annonser.',
      links: ['Åpne kartet'],
      groups: [
        {
          features: [
            ['Priskart', 'Hver forstad farget etter medianprisen.'],
            ['Filtre', 'Boligtypen og perioden kartet viser.'],
            ['Annonser på realestate.com.au', 'Knapper åpner det samme søket på realestate.com.au.'],
            ['Forstadskort og historikk', 'Forstadens median, antall salg og et diagram over år.'],
            ['Søk', 'Finner en forstad etter navn eller postnummer og flyr kartet dit.'],
            ['Språk', 'På 9 språk, etter telefonen eller nettleseren.'],
            [
              'Leie',
              'Hvert postnummer i NSW, VIC, QLD, SA og TAS farget etter medianleien for nye leieavtaler per uke.',
            ],
            ['Installer fra nettleseren', 'Nettversjonen installeres som en app med eget ikon.'],
            [
              'Reklame og fjern reklame',
              'Ett AdMob-banner under kartet på Android. Et engangskjøp til A$2.99 fjerner det. Nettsiden viser ingen reklame.',
            ],
            [
              'Property Trends Pro',
              'Ett kjøp til A$5.99 på Android låser opp leie og hele prishistorikken, og fjerner reklamen. Gratisappen åpner begge for 3 forsteder om dagen.',
            ],
            [
              'iPhone-app',
              'Samme kart, Pro og språk på iPhone, fra samme kode. Den kommer i App Store når utviklerkontoen er åpnet.',
            ],
          ],
        },
      ],
    },
    neurohop: {
      tagline: 'Nevropsykologiske leker for barn fra 2 til 12 år, med trinnvise instruksjoner.',
      lede: 'Et bibliotek med leker for foreldre og fagfolk. Velg alder, hjerneblokk etter Luria og mål, som oppmerksomhet eller selvkontroll, og få leker med trinnene, målet og måter å gjøre dem lettere eller vanskeligere på.',
      links: ['neurohop.workbench-soft.com', 'Personvernerklæring'],
      groups: [
        {
          features: [
            [
              'Katalog med filtre og søk',
              'Kort med bilde, alder, kort tekst og hovedmål. Filtre for alder, hjerneblokk, mål, format og utstyr kan kombineres, og søket finner mens du skriver.',
            ],
            [
              'Lekeside',
              'Hver lek i deler: alder, beskrivelse, mål, utstyr, trinn, lettere, vanskeligere, varianter og tips. Hver lek har sin egen lenke. Lekene er skrevet på russisk, skjermene finnes på 9 språk.',
            ],
            ['Premium-leker', 'Et premium-kort viser en lås. Workbench-abonnementet åpner hele leken.'],
            [
              'Ukens gratislek',
              'Hver uke er én premiumlek åpen uten innlogging og abonnement. Kortet sier «Gratis denne uken», og siden viser dagen den neste åpnes.',
            ],
            ['Annonser', 'AdMob-bannere i appen og AdSense på nettstedet. Abonnementet skjuler dem.'],
            [
              'Innstillinger og Workbench-planen',
              'Google-innlogging, språket, planen med Kjøp og Gjenopprett på Android, personvernvalg for annonser og Slett konto.',
            ],
            [
              'Admin',
              'Eieren redigerer hver lek, laster opp bildet, redigerer listene over mål og formater og importerer mange leker fra en CSV-fil.',
            ],
            [
              'Appikon og butikkoppføring',
              'En myk, smilende hjerne på en ferskenfarget flis. Android-appen kommer på Google Play når gjennomgangen er godkjent, og iPhone-appen følger etter.',
            ],
          ],
        },
      ],
    },
    tripforge: {
      tagline: 'Gjør noen få ord til en reiseplan med priser.',
      lede: 'Oppgi mål, datoer og reisefølge. Utforsk fly, ruter, hotell, leiebil og billigere datoer, og send steder til Tick-a-Lot.',
      links: ['tripforge.workbench-soft.com', 'App Store'],
      groups: [
        {
          features: [
            [
              'Spør',
              'Velg stedene fra en liste over land og byer, en måned eller en dag i kalenderen, antall netter og hvem som drar, eller åpne en lenke fra Tick-a-Lot.',
            ],
            [
              'Fly',
              'De billigste tur-retur-reisene rundt datoen, en priskalender og lenker til Aviasales og Google Flights.',
            ],
            ['Steder', 'De største severdighetene og de skjulte perlene i hver by, filtrert etter interesser.'],
            ['Til Tickalot', 'Ett trykk sender turen til Tick-a-Lot som en liste over severdigheter og en pakkeliste.'],
            ['Innstillinger', 'Appspråket: telefonens, eller ett av 9.'],
            ['Reklame', 'Et banner og en fullskjermannonse på Android. Et engangskjøp av Fjern reklame skjuler dem.'],
            [
              'Tripforge Pro',
              'Ett kjøp på Android gir ubegrensede søk, datoer flyttet opptil 30 dager, opptil 50 lagrede turer og ingen reklame. Gratisappen lar deg prøve: 3 brede søk i måneden og 1 lagret tur.',
            ],
            [
              'Nettsider for søk',
              'En forside per språk med skjemaet, egen tittel, forhåndsbilde og data for søkemotorer, hver i nettstedskartet.',
            ],
            ['Mørk modus', 'Appen og nettsiden følger temaet på telefonen eller i nettleseren.'],
            [
              'Gjenoppretting av søk og lagrede reiser',
              'Mislykkede søk bruker ikke dagskvoten. Prøv på nytt eller forlat søket for å frigi reservasjonen. Sletting av en lagret reise krever bekreftelse; ved lagringsfeil beholdes reisen.',
            ],
          ],
        },
      ],
    },
    'reddit-desk': {
      tagline: 'Lager utkast til Reddit-kommentarer om et repo og skriver dem inn i Chrome.',
      lede: 'En Windows-app for oppgavelinjen. Velg et repo, trykk Finn, og Claude Code lager et utkast for hver tråd repoet kan svare på. Les utkastet ved siden av tråden, trykk så Publiser for meg, og appen publiserer det. Eller åpne Chrome med utkastet på utklippstavlen.',
      links: [],
      groups: [
        {
          features: [
            ['Repovelger', 'En nedtrekksliste med hver git-mappe under roten.'],
            ['Subreddits', 'Claude leser repoet og fyller inn passende subs.'],
            ['Finn tråder', 'Claude Code finner tråder repoet kan svare på og lager et utkast.'],
            [
              'Logg',
              'En stripe nederst i vinduet logger hvert trykk, hvert steg og hver linje Claude skriver, med tid og resultat.',
            ],
            ['Kø', 'Trådene står i en liste, og utkastet til den valgte vises ved siden av med én hovedknapp.'],
            ['Utkast', 'Teksten i feltet er teksten som sendes. Hver endring lagres av seg selv.'],
            [
              'Kjøringer og feil',
              'Hver kjøring viser steget sitt, en fremdriftslinje og tiden som er igjen. En feil tilbyr løsningen sin som en knapp.',
            ],
            ['Taster', 'Hver hovedhandling har en tast, for eksempel Ctrl+Enter for hovedknappen.'],
            ['Åpne i Chrome', 'Chrome åpner tråden med kommentaren skrevet inn, klar til å postes.'],
            ['Publiser for meg', 'Appen skriver kommentaren i sitt eget Chrome-vindu og trykker Save.'],
            ['Innlegg-fanen', 'Lager utkast til innlegg om valgte repoer i passende subs.'],
            ['Skjermbilder og videoer', 'Hvert innlegg lister medier fra repoets skjermbildemappe.'],
            ['Åpne et innlegg', 'Chrome åpner subens innsendingsside med innlegget fylt ut.'],
            ['Utestengelsesrisiko', 'En linje vurderer neste innlegg, og hvert kort sin sub.'],
            ['Testerinnlegg', 'Et innlegg som søker testere for en Android-app fra en liste.'],
            ['Inne i Archon', 'Reddit-fanen i Archon viser dette vinduet i en ramme.'],
            ['Hjelp', '?-knappen forklarer appen, tastene, utestengelsesrisikoen og oppsettet.'],
            [
              'Oppdateringer',
              'Appen oppdaterer seg selv fra GitHub. Ved oppstart og én gang om dagen tilbyr den Oppdater eller Senere, og installerer bare signerte bygg.',
            ],
            ['Språk', 'Innstillingene har en språkliste: systemets eller ett av 9.'],
            ['Ferdigliste', 'Hver postet og hoppet over tråd med dato.'],
          ],
        },
      ],
    },
    songfactory: {
      tagline: 'Gjør en mappe med sanger til en lang YouTube-video i loop og laster den opp.',
      lede: 'Songfactory setter sammen sangene i ett tema over en bakgrunn i loop, lager kapitler og miniatyrbilde, og laster opp etter plan. Claude skriver teksten, og ComfyUI kan tegne bakgrunnen.',
      links: [],
      groups: [
        {
          features: [
            [
              'Lydverksted',
              'Rens eller forbedre valgte sanger i et skrivebordsvindu, med 9 språk og vern mot like filnavn i resultatet.',
            ],
            [
              'Flis-pipeline',
              'Tolv fliser gjør et tema til en YouTube-video og en utgivelse på strømmetjenester: emner, historier, sangtekster, sanger i Suno, rensing, video, opplasting, omslag og utgivelse. Hver flis kan kjøres alene med egne innstillinger.',
            ],
            [
              'Sangkatalog',
              'Hver Suno-sang har en mappe med opptakene, teksten og omslaget. Én spiller spiller hvilket som helst opptak. Sangsiden viser stegene Opptak, Tekst, Bilder og video og Utgivelse, og merker det neste. Jobber viser stegene sine og tiden som er igjen. MP3 Upscaler er innebygd i opptakene: gjenoppretting og opprydding av flere opptak, mastring, referanselyd, jevnt tempo, fremdrift og stopp, FLAC- og MP3-eksport og A/B-spiller.',
            ],
            [
              'Album og refrengvideoen',
              'Et album har sangene i rekkefølge, en beskrivelse og egne bilder. Videoen klipper ut refrenget i hver sang og setter dem sammen med overganger og kapitler.',
            ],
            [
              'Utgivelse på strømmetjenester',
              'Sangene går til Spotify, Yandex Music, VK og flere gjennom distributøren RUMEDIA, som album eller singler. Hver sang får et omslag og gis ut under artisten for stilen sin.',
            ],
            ['Video per sang', 'Lag en video i loop for hver sang, og en samlet video hvis du ønsker det.'],
            ['Installer og sjekk', 'Ett skript installerer verktøyene, og en sjekk tester dem.'],
            ['Lang video fra en spilleliste', 'Sangene i en temamappe glir over i hverandre over et klipp i loop.'],
            [
              'Rensing av KI-spor',
              'Bygget fjerner sus, metallisk glans og brumming fra sangene og beholder originalene.',
            ],
            [
              'Forbedre en sang',
              'Én kommando renser hvilken som helst sang, legger tilbake båndet en tapsbasert koder skar bort, og viser begge spektrogrammene.',
            ],
            ['Sømløs loop', 'Klippet spilles forlengs og så baklengs, så hoppet på slutten forsvinner.'],
            ['Kapitler og miniatyrbilde', 'Beskrivelsen lister hver sang med starttid, og et miniatyrbilde lages.'],
            ['Planlagt opplasting', 'Én kommando laster opp med KI-merke og publiseringstid.'],
            ['Tekst fra Claude', 'Claude skriver YouTube-tittel og beskrivelse ut fra sangene.'],
            ['Bakgrunn fra ComfyUI', 'En prompt i temafilen får ComfyUI til å tegne bakgrunnsklippet.'],
            [
              'ComfyStack-video og bilder fra roboten',
              'Klippflisen animerer omslaget med LTX 2.3 i en lokal ComfyUI, synker leppene til hver sang, lukker loopen med Wan 2.2 og skalerer til 1080p med SeedVR2. Uten omslag tegner en robot ett i Gemini, Google Flow, Krea eller SeaArt.',
            ],
          ],
        },
      ],
    },
    'disk-reorg': {
      tagline: 'Sorterer, fjerner duplikater og arkiverer mapper etter regler.',
      lede: 'disk-reorg flytter filer til en karantenemappe og overlater hver sletting til eieren. Mappene, reglene og beskyttede mønstre ligger i en lokal konfig, utenfor git.',
      links: [],
      groups: [
        {
          features: [
            ['Mapperapport', 'En Markdown-rapport med antall, størrelser, år, filtyper og sannsynlige kopier.'],
            [
              'Duplikater til karantene',
              'Beholder den best plasserte kopien av hver fil og flytter resten til karantene.',
            ],
            [
              'Filer som kan slettes',
              'Installasjonsfiler, torrenter og gamle billetter går til karantene etter regler. Beskyttede mønstre tar vare på viktige navn.',
            ],
            ['Sorter i emnemapper', 'Filene går i emnemapper etter regler, og resten i en reservemappe.'],
            ['Månedlig innboks', 'Ting i Nedlastinger som er eldre enn 30 dager, flyttes til en mappe per måned.'],
            [
              'Planer, flytting og angre',
              'En prøvekjøring skriver en plan du kan redigere, hver flytting havner i en logg, og angre legger alt tilbake.',
            ],
          ],
        },
      ],
    },
  },
};

export default nb;
