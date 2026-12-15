import type { SpatialEditorText } from '../../../spatial/spatial-copy.ts';

const nb: SpatialEditorText = {
  viewMenu: 'Romlig visning',
  views: { perspective: 'Perspektiv', front: 'Forfra', top: 'Ovenfra', side: 'Fra siden' },
  viewHint: 'I perspektiv snur kameraen fritt. I en projeksjon flytter dra-bevegelsen delen bare i det planet.',
  refusals: {
    part: 'Overlapper {name}. Flytt den eller velg et annet sted.',
    wall: 'Går inn i en vegg i oppdraget. Velg et annet sted.',
    bounds: 'Utenfor byggeområdet. Flytt den nærmere midten.',
  },
  fields: { x: 'X', y: 'Y', z: 'Z (dybde)', yaw: 'Giring', pitch: 'Stamping', roll: 'Rulling' },
  fieldErrors: { number: 'Skriv inn et tall.', range: 'Skriv inn en verdi fra {min} til {max}.' },
  heightHandle: 'Dra X, Y eller Z på valgt del for å flytte langs én akse. Shift + musehjul endrer høyden.',
  depthCut: 'Dybdesnitt',
  describe: '{name}: høyde {height}, dybde {depth}, retning: {direction}.',
  upright: 'rett opp eller ned',
  directions: ['nord', 'nordøst', 'øst', 'sørøst', 'sør', 'sørvest', 'vest', 'nordvest'],
  keys: 'Piltastene flytter langs X og Z. Page Up og Page Down endrer høyden. R, T og Y snur rundt X, Y og Z; Shift snur tilbake, Alt fjerner 15°-steget.',
};

export default nb;
