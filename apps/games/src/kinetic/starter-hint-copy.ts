type Label = 'run' | 'dismiss' | 'blankTitle' | 'blankTip';
const copy: Record<string, Record<Label, string>> = {
  en: {
    run: 'Run this machine',
    dismiss: 'Got it',
    blankTitle: 'Your workshop is ready',
    blankTip: 'Choose a part from Parts, place it on the board, then press Run.',
  },
  ru: {
    run: 'Запустить механизм',
    dismiss: 'Понятно',
    blankTitle: 'Мастерская готова',
    blankTip: 'Выберите деталь в Parts, поставьте её на поле и нажмите запуск.',
  },
  de: {
    run: 'Maschine starten',
    dismiss: 'Verstanden',
    blankTitle: 'Deine Werkstatt ist bereit',
    blankTip: 'Wähle ein Teil aus Parts, platziere es und drücke Start.',
  },
  fr: {
    run: 'Lancer la machine',
    dismiss: 'Compris',
    blankTitle: 'Ton atelier est prêt',
    blankTip: 'Choisis une pièce dans Parts, place-la et lance la machine.',
  },
  es: {
    run: 'Iniciar máquina',
    dismiss: 'Entendido',
    blankTitle: 'Tu taller está listo',
    blankTip: 'Elige una pieza en Parts, colócala y pulsa Iniciar.',
  },
  zh: {
    run: '运行机器',
    dismiss: '明白了',
    blankTitle: '工作台已准备好',
    blankTip: '从 Parts 中选择零件，放到工作台上，然后运行。',
  },
  ja: {
    run: '機械を動かす',
    dismiss: '了解',
    blankTitle: '工房の準備ができました',
    blankTip: 'Parts から部品を選び、作業台に置いて実行しよう。',
  },
  ko: {
    run: '기계 실행하기',
    dismiss: '알겠어요',
    blankTitle: '작업실이 준비됐어요',
    blankTip: 'Parts에서 부품을 골라 작업대에 놓고 실행하세요.',
  },
  nb: {
    run: 'Start maskinen',
    dismiss: 'Skjønner',
    blankTitle: 'Verkstedet er klart',
    blankTip: 'Velg en del fra Parts, plasser den og trykk Kjør.',
  },
};
export function starterHintCopy(language: string) {
  const key = language.toLowerCase().split('-')[0];
  return copy[key === 'no' ? 'nb' : key] ?? copy.en!;
}
