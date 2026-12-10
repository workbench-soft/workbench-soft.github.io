import type en from './en.ts';

export default {
  laser: 'Laser',
  flashlight: 'Lommelykt',
  sunWindow: 'Solvindu',
  mirror: 'Speil',
  prism: 'Prisme',
  lightSensor: 'Lyssensor',
  solarPanel: 'Solcellepanel',
  magnifier: 'Forstørrelsesglass',
  detail: {
    laser: 'Sender en rett stråle så lenge den har strøm.',
    flashlight: 'Lyser i en kjegle av tre stråler. En gjenstand i fart som treffer knappen, slår den på for godt.',
    sunWindow: 'Sollys faller fra vinduet i tre parallelle stråler.',
    mirror: 'Speiler en stråle fra begge sider.',
    prism: 'Deler hver stråle i to som går {split} radianer ut fra den gamle banen.',
    lightSensor: 'Sender et signal så lenge en stråle treffer den.',
    solarPanel: 'Gir strøm til tilkoblede apparater så lenge en stråle treffer det.',
    magnifier: 'Samler stråler i et brennpunkt {focal} px unna. En brennbar del der tar fyr etter {seconds} s.',
  },
  mirrorTrick: {
    title: 'Speiltriks',
    description: 'Tenn sensoren bak veggen. Stikkontakten er allerede på.',
    hint: 'Sett ut laseren, koble den til stikkontakten og vri speilet mot sensoren.',
  },
  burningGlass: {
    title: 'Brennglass',
    description: 'Tenn lunta med sollyset.',
    hint: 'Hold forstørrelsesglasset over lunta slik at brennpunktet havner på snora.',
  },
  torchButton: {
    title: 'Lyktknapp',
    description: 'Kula slår på lommelykta. Sørg for at lyset gjør nytte.',
    hint: 'Sett lyssensoren der lyktestrålene lander.',
  },
  solarRelay: {
    title: 'Solstafett',
    description: 'Blås korkkula ned fra hylla. Kula som faller, slår på stikkontakten til laseren.',
    hint: 'Sett solcellepanelet i én prismestråle og koble det til motoren.',
  },
} satisfies typeof en;
