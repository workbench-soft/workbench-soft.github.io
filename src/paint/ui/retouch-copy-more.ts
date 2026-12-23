import type { RetouchCopy } from './retouch-copy-en';

export const es: RetouchCopy = {
  group: 'Retoque',
  strength: 'Intensidad',
  range: 'Rango',
  aligned: 'Alineado',
  tones: { all: 'Todos los tonos', shadows: 'Sombras', midtones: 'Tonos medios', highlights: 'Iluminaciones' },
  tools: {
    smudge: ['Dedo', 'Dedo: arrastra para mezclar los colores cercanos'],
    spotHealing: ['Pincel corrector puntual', 'Corrector puntual: toca o pinta sobre una pequeña imperfección'],
    healing: ['Pincel corrector', 'Pincel corrector: Alt/Option + clic en un origen y luego pinta'],
    smoothing: ['Suavizado', 'Suavizado de piel: arrastra para suavizar la textura fina'],
    dodge: ['Sobreexponer', 'Sobreexponer: arrastra para aclarar'],
    burn: ['Subexponer', 'Subexponer: arrastra para oscurecer'],
  },
};
export const nb: RetouchCopy = {
  group: 'Retusjering',
  strength: 'Styrke',
  range: 'Område',
  aligned: 'Justert',
  tones: { all: 'Alle toner', shadows: 'Skygger', midtones: 'Mellomtoner', highlights: 'Høylys' },
  tools: {
    smudge: ['Gni ut', 'Gni ut: dra for å blande farger i nærheten'],
    spotHealing: ['Punktreparasjon', 'Punktreparasjon: trykk på eller mal over en liten flekk'],
    healing: ['Reparasjonspensel', 'Reparasjonspensel: Alt/Option + klikk på en kilde, og mal deretter'],
    smoothing: ['Utjevning', 'Hudutjevning: dra for å myke opp fin tekstur'],
    dodge: ['Lysne', 'Lysne: dra for å gjøre lysere'],
    burn: ['Mørkne', 'Mørkne: dra for å gjøre mørkere'],
  },
};
