import type { Arch } from '../../types';

const design: Arch['design'] = {
  scale: [
    'Et rom rommer opptil 12 spillere, og hintduellen trenger minst 4.',
    'Workers Free gir 100 000 forespørsler i døgnet, rundt 40 timer tegning i døgnet.',
    'En melding er begrenset til 256 KB, og en tegning til 3000 handlinger.',
  ],
  data: [
    'Hvert rom er et Durable Object med eget SQLite-lager og 3 slags nøkler: meta, canvas og chain:N.',
    'meta holder spillerne, poengene, innstillingene, fasen, chatten og spilltilstanden etter hver endring. canvas lagres høyst hvert 2. sekund.',
    'En tegning er en liste med handlinger på et rutenett på 800 ganger 600. Nettleseren holder en token og innstillinger under nøkler som starter med wg-.',
  ],
  interfaces: [
    'Én WebSocket per spiller på /games/ws/CODE. Worker kobler koden til romobjektet med idFromName.',
    'Den første meldingen, hello, bærer protokollversjonen, token, navn og farge. Etter den kommer state, chat og draw.',
    'Android- og iOS-appene åpner de samme socketene mot spill-Workeren. En Origin-sjekk slipper inn nettstedet og appene.',
  ],
  reliability: [
    'Hibernation API lar et rom i ro forlate minnet, og en socketmelding eller en alarm vekker det fra lageret.',
    'Alarmer driver hver frist og rydder et rom 30 minutter etter at det er tomt.',
    'Et PROTOCOL-nummer lar Worker svare en gammel app i dens eget format. En spiller som faller ut, beholder plassen til rommet fylles på 24 plasser.',
  ],
  security: [
    'Ingen konto. Nettleseren holder en tilfeldig token, og rommet lagrer hashen som spiller-id.',
    'Romobjektet velger ordet og sjekker hvert gjett, så svaret blir på serveren.',
    'Socketer fra andre nettsteder avvises. Navn er begrenset til 20 tegn, chatlinjer til 100.',
  ],
  performance: [
    'Tegningen går som små handlingslister hvert 80. ms, ikke som piksler.',
    'Med hibernation teller 20 WebSocket-meldinger som 1 forespørsel.',
    'Statiske sider koster ingenting, siden run_worker_first bare sender romlenker og socketer gjennom Worker-koden.',
  ],
  operations: [
    'Én Worker rulles ut med wrangler: den statiske mappa dist/ pluss romobjektet. Games-arbeidsflyten ruller ut ved hvert push til main.',
    'mise run check kjører oxlint, typesjekken og Vitest på reglene i hvert spill.',
    'Observerbarhet for Worker er på. Android-appen går ut gjennom lukket testing hos Google Play.',
  ],
  tradeoffs: [
    'Durable Objects med hibernation i stedet for Supabase Realtime, PartyKit eller en VPS, så ingen server og et gratisnivå. Romkoden er skrevet for Cloudflare.',
    'Statiske Astro-sider med en Preact-øy i stedet for en Preact-enkeltsideapp, så søkemotorene får full HTML.',
    'Tegnehandlinger på et fast rutenett i stedet for piksler, så meldingene blir små og angre er ett steg.',
    'Capacitor i stedet for en Trusted Web Activity eller React Native, så de samme sidene kjører i appene med et eget AdMob-banner.',
  ],
};

export default design;
