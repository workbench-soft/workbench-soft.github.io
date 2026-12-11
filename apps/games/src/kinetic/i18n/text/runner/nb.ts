import type en from './en.ts';

export default {
  runnerWheel: 'Ekornhjul',
  bumpRunner: 'Musemotor med dyttstart',
  drumTreadmill: 'Løpetrommel',
  windmill: 'Vindmølle',
  handCrank: 'Håndsveiv',
  beltGenerator: 'Reimgenerator',
  beltFan: 'Reimdrevet vifte',
  detail: {
    runnerWheel: 'Ekornet Tina løper uten pause og driver reima. Reima slurer over 12 N m.',
    bumpRunner: 'Et dytt vekker musa. Den driver reima i 4 sekunder og hviler til neste dytt.',
    drumTreadmill: 'En leke eller et dyr som løper oppå, driver trommelen med friksjon. Reima driver neste trinse.',
    windmill: 'Luft fra en vifte som går eller en blåsebelg driver bladene. Reima fører rotasjonen videre.',
    handCrank: 'Vipp sveivspaken for å drive reima. Vipp den tilbake for å stoppe. Spaken sender også HIGH.',
    beltGenerator: 'Sender HIGH mens reima driver den raskere enn 1,2 rad/s. Spolen bremser akselen litt.',
    beltFan: 'Blåser langs pila. Jo raskere reima driver den, jo sterkere luft, opptil 3 rad/s.',
  },
  wheel: {
    title: 'Ekornkraft',
    description: 'Blås korkkula av hylla og inn i hjørnet. Tina løper allerede i hjulet sitt.',
    hint: 'Sett den reimdrevne vifta mellom hjulet og kula med pila mot høyre, og koble den med reim til hjulet.',
  },
  wind: {
    title: 'Vindstafett',
    description: 'Viften står for langt fra korkkula. Send vinden videre med en reim.',
    hint: 'Sett vindmølla i luftstrømmen og koble den med reim til vifta ved kula.',
  },
  bump: {
    title: 'Musealarm',
    description: 'Kula som faller, må starte transportbåndet som bærer korkkula til hjørnet.',
    hint: 'Sett musemotoren under kula som faller, koble den med reim til generatoren og generatoren med ledning til båndet.',
  },
  drum: {
    title: 'Leke på trommelen',
    description: 'Lekebilen løper bare på stedet. Gjør løpet om til vind for korkkula.',
    hint: 'Sett løpetrommelen under bilen og koble trommelen med reim til vifta ved kula.',
  },
  crank: {
    title: 'Sveiv i gang',
    description: 'Blås korkkula inn i hjørnet for hånd.',
    hint: 'Sett ut håndsveiven, koble den med reim til vifta og slå på spaken.',
  },
} satisfies typeof en;
