import type { Lang } from './langs.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

/** G03 lesson: a switch fires the spring glove at a domino. */
export const GLOVE_LESSON_TEXT: Record<Lang, MissionText> = {
  en: [
    'Punch the domino',
    'The switch is already on. Wire it to a spring glove and knock the domino over.',
    'Put the glove at (300, 376) facing the domino and wire the switch to it.',
  ],
  ru: [
    'Ударь доминошку',
    'Выключатель уже включён. Подключи к нему перчатку на пружине и сбей доминошку.',
    'Поставь перчатку в (300, 376) лицом к доминошке и протяни провод от выключателя.',
  ],
  de: [
    'Box den Dominostein',
    'Der Schalter ist schon an. Verbinde ihn mit einem Federhandschuh und wirf den Dominostein um.',
    'Stell den Handschuh bei (300, 376) zum Dominostein hin und verdrahte den Schalter mit ihm.',
  ],
  fr: [
    'Frappe le domino',
    'L’interrupteur est déjà allumé. Relie-le à un gant à ressort et renverse le domino.',
    'Pose le gant en (300, 376) face au domino et relie l’interrupteur au gant.',
  ],
  es: [
    'Golpea la ficha',
    'El interruptor ya está encendido. Conéctalo a un guante de resorte y tumba la ficha.',
    'Pon el guante en (300, 376) mirando a la ficha y conecta el interruptor.',
  ],
  zh: [
    '一拳打倒骨牌',
    '开关已经打开。把它连到弹簧拳套上，打倒多米诺骨牌。',
    '把拳套放在 (300, 376) 对着骨牌，再从开关接一根导线过去。',
  ],
  ja: [
    'ドミノにパンチ',
    'スイッチはもう入っている。バネのグローブにつないでドミノを倒そう。',
    'グローブを (300, 376) にドミノへ向けて置き、スイッチから配線しよう。',
  ],
  ko: [
    '도미노에 한 방',
    '스위치는 이미 켜져 있습니다. 스프링 글러브에 연결해 도미노를 쓰러뜨리세요.',
    '글러브를 (300, 376)에 도미노 쪽으로 놓고 스위치에서 전선을 이으세요.',
  ],
  nb: [
    'Slå ned dominobrikken',
    'Bryteren er allerede på. Koble den til en fjærhanske og slå dominobrikken over ende.',
    'Sett hansken på (300, 376) mot dominobrikken og koble bryteren til den.',
  ],
};

/** G03 lesson: a switch opens the latch and the hammer swings into a domino. */
export const HAMMER_LESSON_TEXT: Record<Lang, MissionText> = {
  en: [
    'Drop the hammer',
    'A domino stands under an empty spot. Hang a latch hammer there and let the switch open its latch.',
    'Put the hammer at (350, 300) with its handle over the domino and wire the switch to it.',
  ],
  ru: [
    'Урони молоток',
    'Доминошка стоит под пустым местом. Повесь там молоток на защёлке, и пусть выключатель откроет защёлку.',
    'Поставь молоток в (350, 300) рукоятью над доминошкой и протяни провод от выключателя.',
  ],
  de: [
    'Lass den Hammer fallen',
    'Ein Dominostein steht unter einer leeren Stelle. Häng dort einen Riegelhammer auf und lass den Schalter den Riegel öffnen.',
    'Stell den Hammer bei (350, 300) mit dem Stiel über den Dominostein und verdrahte den Schalter mit ihm.',
  ],
  fr: [
    'Lâche le marteau',
    'Un domino attend sous un emplacement vide. Accroche-y un marteau à loquet et laisse l’interrupteur ouvrir le loquet.',
    'Pose le marteau en (350, 300), le manche au-dessus du domino, et relie l’interrupteur au marteau.',
  ],
  es: [
    'Suelta el martillo',
    'Una ficha está bajo un hueco vacío. Cuelga ahí un martillo con pestillo y deja que el interruptor abra el pestillo.',
    'Pon el martillo en (350, 300) con el mango sobre la ficha y conecta el interruptor.',
  ],
  zh: [
    '放下锤子',
    '一块骨牌立在一个空位下面。在那里挂一把插销锤，让开关打开插销。',
    '把锤子放在 (350, 300)，锤柄在骨牌上方，再从开关接一根导线过去。',
  ],
  ja: [
    'ハンマーを落とそう',
    '空いた場所の下にドミノが立っている。そこにラッチハンマーを掛けて、スイッチでラッチを外そう。',
    'ハンマーを柄がドミノの上に来るように (350, 300) に置き、スイッチから配線しよう。',
  ],
  ko: [
    '망치를 떨어뜨려라',
    '빈자리 아래에 도미노가 서 있습니다. 거기에 걸쇠 망치를 걸고 스위치로 걸쇠를 여세요.',
    '망치를 손잡이가 도미노 위에 오도록 (350, 300)에 놓고 스위치에서 전선을 이으세요.',
  ],
  nb: [
    'Slipp hammeren',
    'En dominobrikke står under en tom plass. Heng en klinkehammer der og la bryteren åpne klinken.',
    'Sett hammeren på (350, 300) med skaftet over dominobrikken og koble bryteren til den.',
  ],
};
