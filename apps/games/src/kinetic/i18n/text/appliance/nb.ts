import type en from './en.ts';

export default {
  wallSocket: 'Stikkontakt',
  powerStrip: 'Grenuttak',
  deskLamp: 'Skrivebordslampe',
  toaster: 'Brødrister',
  toastSlice: 'Skive ristet brød',
  vacuumCleaner: 'Støvsuger',
  kitchenMixer: 'Kjøkkenmikser',
  electricMotor: 'Elmotor',
  detail: {
    wallSocket: 'Gir strøm så lenge vippen står på. En gjenstand i fart som treffer kontakten, slår om vippen.',
    powerStrip: 'Sender strøm fra hvilken som helst inngangsledning til alle tilkoblede apparater.',
    deskLamp:
      'Lyser fra skjermen så lenge den har strøm og bryteren er på. Et rykk i tauet på snora slår bryteren om. Lyssensorer ser strålen.',
    toaster:
      'Etter 1 sekund med strøm spretter den det som ligger oppå, rett opp. Er det tomt, spretter dens egen skive ut én gang.',
    toastSlice: 'En lett skive. Brødristeren spretter også ut en egen.',
    vacuumCleaner: 'Med strøm trekker den lette, løse gjenstander mot munnstykket.',
    kitchenMixer: 'Med strøm snurrer akselen fort, men svakt. Koble den til en trinse med reim.',
    electricMotor: 'Med strøm drar den reimen sakte og med stor kraft.',
  },
  toast: {
    title: 'Toast i lufta',
    description: 'Få mursteinen opp på den høye hylla. Stålkula treffer stikkontakten på vei ned.',
    hint: 'Sett brødristeren under mursteinen og koble stikkontakten til den.',
  },
  slices: {
    title: 'Toast til to',
    description: 'Få begge skivene i kurven.',
    hint: 'En tom brødrister spretter ut sin egen skive. Vipp den mot kurven, og koble stikkontakten til begge brødristerne.',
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
  cord: {
    title: 'Dra i snora',
    description: 'Skrivebordslampa er slått av. Slå den på så lyset når lyssensoren.',
    hint: 'Koble stikkontakten til lampa, og heng stålkula i lampa med et tau. Fallet rykker i snora.',
  },
} satisfies typeof en;
