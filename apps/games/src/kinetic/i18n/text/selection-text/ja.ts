import type en from './en.ts';

export default {
  chooseDestination: '仕掛け上で接続先を選ぶ',
  connect: '仕掛け上で接続',
  connectHelp: '作業台で対応する部品を選ぶか、下の正確なポート選択を使ってください。',
  summary: '選択範囲をテキストでコピー・貼り付け',
  help: 'ブラウザーがクリップボードを使えないときはこの欄を使います。コピーすると選択範囲が入ります。UTF-8 テキストで最大 128 KiB です。',
  json: 'Kinetic の選択範囲 JSON',
  select: 'テキストを選択',
  paste: 'テキストを貼り付け',
} satisfies typeof en;
