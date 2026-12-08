type Label = 'title' | 'tip' | 'open' | 'dismiss';

const copy: Record<string, Record<Label, string>> = {
  en: {
    title: 'Your workbench is empty',
    tip: 'Open Parts, pick a part such as Brass ball, then click the workbench to place it. Press Run machine to watch it move.',
    open: 'Open Parts',
    dismiss: 'Got it',
  },
  ru: {
    title: 'Рабочее поле пусто',
    tip: 'Откройте Parts, выберите деталь, например Brass ball, и нажмите на поле, чтобы поставить её. Нажмите Run machine, чтобы запустить механизм.',
    open: 'Открыть Parts',
    dismiss: 'Понятно',
  },
  de: {
    title: 'Deine Werkbank ist leer',
    tip: 'Öffne Parts, wähle ein Teil wie Brass ball und klicke auf die Werkbank, um es zu platzieren. Drücke Run machine, um es laufen zu lassen.',
    open: 'Parts öffnen',
    dismiss: 'Verstanden',
  },
  fr: {
    title: 'Ton atelier est vide',
    tip: 'Ouvre Parts, choisis une pièce comme Brass ball, puis clique sur l’atelier pour la placer. Appuie sur Run machine pour la voir bouger.',
    open: 'Ouvrir Parts',
    dismiss: 'Compris',
  },
  es: {
    title: 'Tu taller está vacío',
    tip: 'Abre Parts, elige una pieza como Brass ball y pulsa el taller para colocarla. Pulsa Run machine para verla moverse.',
    open: 'Abrir Parts',
    dismiss: 'Entendido',
  },
  zh: {
    title: '工作台是空的',
    tip: '打开 Parts，选择一个零件（例如 Brass ball），然后点击工作台放置它。按 Run machine 让它动起来。',
    open: '打开 Parts',
    dismiss: '明白了',
  },
  ja: {
    title: '作業台は空です',
    tip: 'Parts を開いて Brass ball などの部品を選び、作業台をクリックして置きます。Run machine を押すと動きます。',
    open: 'Parts を開く',
    dismiss: '了解',
  },
  ko: {
    title: '작업대가 비어 있어요',
    tip: 'Parts를 열어 Brass ball 같은 부품을 고른 뒤 작업대를 눌러 놓으세요. Run machine을 누르면 움직여요.',
    open: 'Parts 열기',
    dismiss: '알겠어요',
  },
  nb: {
    title: 'Arbeidsbenken er tom',
    tip: 'Åpne Parts, velg en del som Brass ball, og klikk på arbeidsbenken for å plassere den. Trykk Run machine for å se den bevege seg.',
    open: 'Åpne Parts',
    dismiss: 'Skjønner',
  },
};

export const emptyBoardLanguages = Object.keys(copy);

export function emptyBoardCopy(locale = typeof navigator === 'undefined' ? 'en' : navigator.language) {
  const prefix = locale.toLowerCase().split('-')[0];
  const key = prefix === 'no' ? 'nb' : prefix;
  const lang = Object.hasOwn(copy, key) ? key : 'en';
  return { lang, ...copy[lang] };
}
