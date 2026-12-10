import type en from './en.ts';

export default {
  candle: 'Stearinlys',
  match: 'Fyrstikk',
  fuse: 'Lunte',
  flint: 'Flintestein',
  dynamite: 'Dynamitt',
  powderKeg: 'Kruttønne',
  nitro: 'Nitroflaske',
  rocket: 'Leketøysrakett',
  detonator: 'Tennmaskin',
  brickPanel: 'Murvegg',
  plankWall: 'Plankevegg',
  candleDetail: 'Brenner hele kjøringen. En branndel som rører flammen i 0,2 s, tar fyr.',
  matchDetail: 'Tenner når den treffer noe hardt, og slukner etter 4 sekunder.',
  fuseDetail: 'Flammen løper langs lunten på 2,7 sekunder og tenner det som rører enden.',
  flintDetail: 'Et hardt slag gir en gnist som tenner branndeler innen {radius} px.',
  dynamiteDetail:
    'Eksploderer 1 sekund etter at den er tent, eller med en gang på et HIGH-signal. Smellet dytter deler innen {radius} px og knuser mur og tre i nærheten.',
  powderKegDetail: 'Eksploderer et halvt sekund etter at den er tent, med {radius} px rekkevidde.',
  nitroDetail: 'Eksploderer ved et hardt støt eller når ild rører den. Håndter varsomt.',
  rocketDetail: 'Når den er tent, skyver den seg fremover i 1,5 sekunder.',
  detonatorDetail: 'Sender HIGH mens {mass} kg eller mer trykker på stempelet. Koble den til dynamitt.',
  brickPanelDetail: 'Et kraftig smell like ved slår hull i den. Andre slag tåler den.',
  plankWallDetail: 'Et smell innen rekkevidde knuser den til fliser. Ild alene lar den stå.',
} satisfies typeof en;
