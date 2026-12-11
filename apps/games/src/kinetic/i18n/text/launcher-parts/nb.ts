import type en from './en.ts';

export default {
  cannon: 'Kanon',
  toyGun: 'Lekepistol',
  springGlove: 'Fjærhanske',
  latchHammer: 'Klinkehammer',
  cannonDetail:
    'Skyter én tung kule når en flamme berører tennhullet eller et HIGH-signal kommer. Rekylerer når den skyter.',
  toyGunDetail: 'Skyter én klinkekule når et tau knyttet til avtrekkeren strammes.',
  springGloveDetail: 'Slår ut på HIGH og trekker seg tilbake på LOW. Det den treffer, teller som truffet.',
  latchHammerDetail: 'Holdes oppe av en klinke. Et HIGH-signal slipper den, og den slår på det som ligger under.',
  launchSpeed: 'Utgangsfart',
  launchAngle: 'Elevasjon',
} satisfies typeof en;
