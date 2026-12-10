import type en from './en.ts';

export default {
  candle: 'Kerze',
  match: 'Streichholz',
  fuse: 'Zündschnur',
  flint: 'Feuerstein',
  dynamite: 'Dynamit',
  powderKeg: 'Pulverfass',
  nitro: 'Nitroflasche',
  rocket: 'Spielzeugrakete',
  detonator: 'Zündmaschine',
  brickPanel: 'Ziegelwand',
  plankWall: 'Bretterwand',
  candleDetail: 'Brennt den ganzen Lauf. Ein Feuerteil, das die Flamme 0,2 s berührt, fängt Feuer.',
  matchDetail: 'Zündet bei einem harten Schlag und erlischt nach 4 Sekunden.',
  fuseDetail: 'Die Flamme läuft in 2,7 Sekunden die Schnur entlang und zündet, was ihr Ende berührt.',
  flintDetail: 'Ein harter Schlag schlägt einen Funken, der Feuerteile im Umkreis von {radius} px zündet.',
  dynamiteDetail:
    'Explodiert 1 Sekunde nach dem Zünden oder sofort bei einem HIGH-Signal. Die Explosion stößt Teile im Umkreis von {radius} px weg und bricht Ziegel und Holz in der Nähe.',
  powderKegDetail: 'Explodiert eine halbe Sekunde nach dem Zünden, mit {radius} px Reichweite.',
  nitroDetail: 'Explodiert bei einem harten Stoß oder wenn Feuer es berührt. Vorsichtig behandeln.',
  rocketDetail: 'Einmal gezündet, schiebt sie sich 1,5 Sekunden lang in Richtung ihrer Spitze.',
  detonatorDetail: 'Sendet HIGH, solange {mass} kg oder mehr auf den Kolben drücken. Mit Dynamit verbinden.',
  brickPanelDetail: 'Eine starke Explosion in der Nähe schlägt ein Loch hinein. Andere Treffer hält sie aus.',
  plankWallDetail: 'Eine Explosion in Reichweite zersplittert sie. Feuer allein lässt sie ganz.',
} satisfies typeof en;
