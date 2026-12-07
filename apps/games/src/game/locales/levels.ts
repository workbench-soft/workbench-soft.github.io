import type { Lang } from '../../shared/protocol.ts';
import type { Key } from '../i18n.ts';

/** Labels of the word levels and the arrow tool, kept here so each locale file stays short. */
const en = {
  difficulty: 'Word level',
  easyWords: 'Easy',
  mediumWords: 'Medium',
  hardWords: 'Hard (C2)',
  levelLangs: 'Medium and hard words come in English and Russian.',
  arrow: 'Arrow',
};

export type LevelKey = keyof typeof en;
/** The labels each locale file holds itself. */
export type OwnKey = Exclude<Key, LevelKey>;

export const levels: Record<Lang, Record<LevelKey, string>> = {
  en,
  ru: {
    difficulty: 'Сложность слов',
    easyWords: 'Простые',
    mediumWords: 'Средние',
    hardWords: 'Сложные (C2)',
    levelLangs: 'Средние и сложные слова есть на английском и русском.',
    arrow: 'Стрелка',
  },
  de: {
    difficulty: 'Wortniveau',
    easyWords: 'Leicht',
    mediumWords: 'Mittel',
    hardWords: 'Schwer (C2)',
    levelLangs: 'Mittlere und schwere Wörter gibt es auf Englisch und Russisch.',
    arrow: 'Pfeil',
  },
  fr: {
    difficulty: 'Niveau des mots',
    easyWords: 'Faciles',
    mediumWords: 'Moyens',
    hardWords: 'Difficiles (C2)',
    levelLangs: 'Les mots moyens et difficiles existent en anglais et en russe.',
    arrow: 'Flèche',
  },
  es: {
    difficulty: 'Nivel de palabras',
    easyWords: 'Fáciles',
    mediumWords: 'Medias',
    hardWords: 'Difíciles (C2)',
    levelLangs: 'Las palabras medias y difíciles están en inglés y ruso.',
    arrow: 'Flecha',
  },
  zh: {
    difficulty: '词语难度',
    easyWords: '简单',
    mediumWords: '中等',
    hardWords: '困难 (C2)',
    levelLangs: '中等和困难词语只有英语和俄语。',
    arrow: '箭头',
  },
  ja: {
    difficulty: '単語の難しさ',
    easyWords: 'かんたん',
    mediumWords: 'ふつう',
    hardWords: 'むずかしい (C2)',
    levelLangs: 'ふつうとむずかしい単語は英語とロシア語だけです。',
    arrow: '矢印',
  },
  ko: {
    difficulty: '단어 난이도',
    easyWords: '쉬움',
    mediumWords: '보통',
    hardWords: '어려움 (C2)',
    levelLangs: '보통과 어려움 단어는 영어와 러시아어만 있어요.',
    arrow: '화살표',
  },
  nb: {
    difficulty: 'Ordnivå',
    easyWords: 'Lette',
    mediumWords: 'Middels',
    hardWords: 'Vanskelige (C2)',
    levelLangs: 'Middels og vanskelige ord finnes på engelsk og russisk.',
    arrow: 'Pil',
  },
};
