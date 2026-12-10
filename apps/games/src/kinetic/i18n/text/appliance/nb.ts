import type en from './en.ts';

export default {
  wallSocket: 'Stikkontakt',
  powerStrip: 'Grenuttak',
  deskLamp: 'Skrivebordslampe',
  toaster: 'Brødrister',
  vacuumCleaner: 'Støvsuger',
  kitchenMixer: 'Kjøkkenmikser',
  electricMotor: 'Elmotor',
  detail: {
    wallSocket: 'Gir strøm så lenge vippen står på. En gjenstand i fart som treffer kontakten, slår om vippen.',
    powerStrip: 'Sender strøm fra hvilken som helst inngangsledning til alle tilkoblede apparater.',
    deskLamp: 'Lyser så lenge den har strøm. Lyssensorer ser den.',
    toaster: 'Etter 1 sekund med strøm spretter den det som ligger oppå, rett opp.',
    vacuumCleaner: 'Med strøm trekker den lette, løse gjenstander mot munnstykket.',
    kitchenMixer: 'Med strøm snurrer akselen fort, men svakt. Koble den til en trinse med reim.',
    electricMotor: 'Med strøm drar den reimen sakte og med stor kraft.',
  },
  toast: {
    title: 'Toast i lufta',
    description: 'Få mursteinen opp på den høye hylla. Stålkula treffer stikkontakten på vei ned.',
    hint: 'Sett brødristeren under mursteinen og koble stikkontakten til den.',
  },
  sweep: {
    title: 'Rent bord',
    description: 'Én stikkontakt må drive både støvsugeren og mikservifta. Få korkkula bort til støvsugeren.',
    hint: 'Sett grenuttaket, koble stikkontakten til det og det til støvsugeren og mikseren.',
  },
  plant: {
    title: 'Ekornkraftverket',
    description: 'Tina driver generatoren. Bruk strømmen til å blåse korkkula fra hylla og inn i hjørnet.',
    hint: 'Sett elmotoren, koble den med reim til vifta og med ledning til grenuttaket.',
  },
} satisfies typeof en;
