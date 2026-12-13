import type { LibraryText } from './en.ts';

/** Japanese text for `library-copy.ts`. */
export default {
  lessonParts: '現在の練習で使う部品です。',
  showAll: {
    one: '全 {n} 個の部品を表示',
    few: '全 {n} 個の部品を表示',
    many: '全 {n} 個の部品を表示',
    other: '全 {n} 個の部品を表示',
  },
  availableOnly: '使える部品のみ',
  showUnavailable: '使えない部品も表示',
  findOrFilter: '部品を検索・絞り込み',
  category: '部品カテゴリ',
  allCategories: 'すべてのカテゴリ',
  categories: {
    Payload: '荷物',
    Structure: '構造',
    Power: '動力',
  },
  collection: '部品コレクション',
  lesson: 'レッスンの部品',
  all: 'すべての部品',
  favorites: 'お気に入り',
  recent: '最近',
  find: '部品を検索',
  placeholder: '名前、素材、用途',
  searchHelp: '英語で検索してください（例:「wood」「cog」「lift」）。サイズはシーンのピクセル単位です。',
  expandAll: 'すべて展開',
  collapseAll: 'すべて折りたたむ',
  connect: '＋ 部品をつなぐ',
} satisfies LibraryText;
