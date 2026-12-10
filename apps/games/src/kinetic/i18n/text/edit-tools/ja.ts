import type { EditToolsText } from './en.ts';

export default {
  rotateLeft: '左に 15° 回転',
  rotateRight: '右に 15° 回転',
  gridSnap: 'グリッドにスナップ',
  off: 'オフ',
  gearSnap: '歯車・ラックにスナップ',
  gearTitle: '近くの歯車とラックの間隔がグリッドより優先されます。',
  gearHelp: '近くの歯車やラックを揃えます。接続は別に行います。',
  selected: {
    one: '{n} 個の部品を選択中',
    few: '{n} 個の部品を選択中',
    many: '{n} 個の部品を選択中',
    other: '{n} 個の部品を選択中',
  },
  primaryNamed: 'メイン: {name}',
  primary: 'メイン',
  selectAll: '編集可能をすべて選択',
  clearSelection: '選択を解除',
  selectMultiple: '複数の部品を選択',
  partsInSelection: '選択中の部品',
  groupHelp:
    '選択した部品をまとめて移動、コピー、複製、削除できます。回転、設定の変更、接続の編集は部品を 1 つだけ選んで行います。下のプロパティはメインの部品を表します。',
} satisfies EditToolsText;
