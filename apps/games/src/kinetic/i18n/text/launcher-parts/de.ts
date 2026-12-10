import type en from './en.ts';

export default {
  cannon: 'Kanone',
  toyGun: 'Spielzeugpistole',
  springGlove: 'Federhandschuh',
  latchHammer: 'Riegelhammer',
  cannonDetail:
    'Feuert eine schwere Kugel, wenn eine Flamme das Zündloch berührt oder ein HIGH-Signal kommt. Stößt beim Schuss zurück.',
  toyGunDetail: 'Feuert eine Murmel, wenn ein Seil am Abzug straff wird.',
  springGloveDetail: 'Schlägt bei HIGH zu und zieht bei LOW zurück. Was er trifft, gilt als getroffen.',
  latchHammerDetail:
    'Von einem Riegel gehalten. Ein HIGH-Signal lässt ihn fallen und auf das Darunterliegende schlagen.',
  launchSpeed: 'Mündungsgeschwindigkeit',
  launchAngle: 'Erhöhung',
} satisfies typeof en;
