import type en from './en.ts';

export default {
  missing: '部品がありません',
  hoseOut: '{name} への空気出口ホース',
  hoseIn: '{name} からの空気入口ホース',
  wireTo: '{name} への配線',
  wireFrom: '{name} からの配線',
  hoistLeft: '{name} への左ホイストポート',
  hoistRight: '{name} への右ホイストポート',
  weld: '{name} への固定接合',
  rack: '{name} へのラック駆動',
  rope: '{name} へのロープ（{length} px）',
  gear: '{name} へのギア',
  belt: '{name} へのベルト',
  spring: '{name} へのばね',
  choose: '削除する接続を選んでください。',
} satisfies typeof en;
