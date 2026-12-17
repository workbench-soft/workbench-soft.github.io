import type { SpatialEditorText } from '../../../spatial/spatial-copy.ts';

const de: SpatialEditorText = {
  viewMenu: 'Räumliche Ansicht',
  views: { perspective: 'Perspektive', front: 'Vorne', top: 'Oben', side: 'Seite' },
  viewHint: 'In der Perspektive dreht die Kamera frei. In einer Projektion bewegt Ziehen ein Teil nur in dieser Ebene.',
  refusals: {
    part: 'Überschneidet sich mit {name}. Verschieben Sie es oder wählen Sie einen anderen Platz.',
    wall: 'Ragt in eine Missionswand. Wählen Sie einen anderen Platz.',
    bounds: 'Außerhalb des Baubereichs. Rücken Sie es näher zur Mitte.',
  },
  fields: { x: 'X', y: 'Y', z: 'Z (Tiefe)', yaw: 'Gieren', pitch: 'Nicken', roll: 'Rollen' },
  fieldErrors: { number: 'Geben Sie eine Zahl ein.', range: 'Geben Sie einen Wert von {min} bis {max} ein.' },
  heightHandle:
    'Ziehe X, Y oder Z am gewählten Teil, um es entlang einer Achse zu bewegen. Umschalt + Mausrad ändert die Höhe.',
  depthCut: 'Tiefenschnitt',
  describe: '{name}: Höhe {height}, Tiefe {depth}, Richtung: {direction}.',
  upright: 'senkrecht nach oben oder unten',
  directions: ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'],
  keys: 'Pfeiltasten bewegen entlang X und Z. Bild auf und Bild ab ändern die Höhe. R, T und Y drehen um X, Y und Z; Umschalt dreht zurück, Alt hebt den 15°-Schritt auf.',
};

export default de;
