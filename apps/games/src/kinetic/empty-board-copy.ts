import { defineCopy } from './i18n/define.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';

// The Parts panel keeps its name in every language, so the hint names it as shown.
export const emptyBoardCopy = defineCopy(
  'empty-board',
  {
    title: 'Your workbench is empty',
    tip: 'Open Parts, pick a part such as the brass ball, then click the workbench to place it. Run the machine to watch it move.',
    open: 'Open Parts',
    dismiss: 'Got it',
  },
  {
    ru: {
      title: 'Рабочее поле пусто',
      tip: 'Откройте Parts, выберите деталь, например латунный шар, и нажмите на поле, чтобы поставить её. Запустите механизм, чтобы увидеть движение.',
      open: 'Открыть Parts',
      dismiss: 'Понятно',
    },
    de: {
      title: 'Deine Werkbank ist leer',
      tip: 'Öffne Parts, wähle ein Teil wie die Messingkugel und klicke auf die Werkbank, um es zu platzieren. Starte die Maschine, um sie laufen zu sehen.',
      open: 'Parts öffnen',
      dismiss: 'Verstanden',
    },
    fr: {
      title: 'Ton atelier est vide',
      tip: 'Ouvre Parts, choisis une pièce comme la bille en laiton, puis clique sur l’atelier pour la placer. Lance la machine pour la voir bouger.',
      open: 'Ouvrir Parts',
      dismiss: 'Compris',
    },
    es: {
      title: 'Tu taller está vacío',
      tip: 'Abre Parts, elige una pieza como la bola de latón y pulsa el taller para colocarla. Pon en marcha la máquina para verla moverse.',
      open: 'Abrir Parts',
      dismiss: 'Entendido',
    },
    zh: {
      title: '工作台是空的',
      tip: '打开 Parts，选择一个零件（例如黄铜球），然后点击工作台放置它。运行机器，看看它怎么动。',
      open: '打开 Parts',
      dismiss: '明白了',
    },
    ja: {
      title: '作業台は空です',
      tip: 'Parts を開いて真ちゅうの球などの部品を選び、作業台をクリックして置きます。機械を動かして動きを見よう。',
      open: 'Parts を開く',
      dismiss: '了解',
    },
    ko: {
      title: '작업대가 비어 있어요',
      tip: 'Parts를 열어 황동 공 같은 부품을 고른 뒤 작업대를 눌러 놓으세요. 기계를 실행하면 움직여요.',
      open: 'Parts 열기',
      dismiss: '알겠어요',
    },
    nb: {
      title: 'Arbeidsbenken er tom',
      tip: 'Åpne Parts, velg en del som messingkulen, og klikk på arbeidsbenken for å plassere den. Start maskinen for å se den bevege seg.',
      open: 'Åpne Parts',
      dismiss: 'Skjønner',
    },
  },
);

export const emptyBoardLanguages = [...KINETIC_LANGS];
